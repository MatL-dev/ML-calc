import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Calculator } from "../components/Calculator";

describe("Calculator", () => {
  it("keeps equals disabled when empty", async () => {
    render(<Calculator evaluateFn={vi.fn()} />);
    expect(screen.getByRole("button", { name: "=" })).toBeDisabled();
  });

  it("ignores second operator after an operator", async () => {
    const user = userEvent.setup();
    const evaluateFn = vi.fn().mockResolvedValue({ result: 99 });
    render(<Calculator evaluateFn={evaluateFn} />);

    await user.click(screen.getByRole("button", { name: "1" }));
    await user.click(screen.getByRole("button", { name: "+" }));
    expect(screen.getByRole("button", { name: "+" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "2" }));
    await user.click(screen.getByRole("button", { name: "=" }));

    expect(evaluateFn).toHaveBeenCalledWith("1+2");
    expect(await screen.findByText("99")).toBeInTheDocument();
  });

  it("disables equals while parentheses are open", async () => {
    const user = userEvent.setup();
    const evaluateFn = vi.fn();
    render(<Calculator evaluateFn={evaluateFn} />);

    await user.click(screen.getByRole("button", { name: "(" }));
    await user.click(screen.getByRole("button", { name: "1" }));
    await user.click(screen.getByRole("button", { name: "+" }));
    await user.click(screen.getByRole("button", { name: "2" }));

    expect(screen.getByRole("button", { name: "=" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "=" }));
    expect(evaluateFn).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: ")" }));
    expect(screen.getByRole("button", { name: "=" })).toBeEnabled();
  });

  it("shows successful result from mocked evaluate", async () => {
    const user = userEvent.setup();
    const evaluateFn = vi.fn().mockResolvedValue({ result: 42 });
    render(<Calculator evaluateFn={evaluateFn} />);

    await user.click(screen.getByRole("button", { name: "1" }));
    await user.click(screen.getByRole("button", { name: "+" }));
    await user.click(screen.getByRole("button", { name: "2" }));
    await user.click(screen.getByRole("button", { name: "=" }));

    expect(await screen.findByText("42")).toBeInTheDocument();
    expect(evaluateFn).toHaveBeenCalledWith("1+2");
  });

  it("shows API error in display", async () => {
    const user = userEvent.setup();
    const { ApiError } = await import("../lib/api");
    const evaluateFn = vi.fn().mockRejectedValue(new ApiError("division by zero"));
    render(<Calculator evaluateFn={evaluateFn} />);

    await user.click(screen.getByRole("button", { name: "1" }));
    await user.click(screen.getByRole("button", { name: "\u00F7" }));
    await user.click(screen.getByRole("button", { name: "0" }));
    await user.click(screen.getByRole("button", { name: "=" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("division by zero");
  });

  it("clears the formula after equals and starts fresh on next digit", async () => {
    const user = userEvent.setup();
    const evaluateFn = vi.fn().mockResolvedValue({ result: 3 });
    render(<Calculator evaluateFn={evaluateFn} />);

    await user.click(screen.getByRole("button", { name: "1" }));
    await user.click(screen.getByRole("button", { name: "+" }));
    await user.click(screen.getByRole("button", { name: "2" }));
    await user.click(screen.getByRole("button", { name: "=" }));
    expect(await screen.findByText((_, el) => el?.classList.contains("calc-result") === true && el.textContent === "3")).toBeInTheDocument();
    expect(screen.getByLabelText("Expression")).toHaveTextContent("0");

    await user.click(screen.getByRole("button", { name: "9" }));
    expect(screen.getByLabelText("Expression")).toHaveTextContent(/^9/);
    expect(document.querySelector(".calc-result")).toBeNull();
  });

  it("continues from result when an operator is pressed after equals", async () => {
    const user = userEvent.setup();
    const evaluateFn = vi.fn().mockResolvedValue({ result: 3 });
    render(<Calculator evaluateFn={evaluateFn} />);

    await user.click(screen.getByRole("button", { name: "1" }));
    await user.click(screen.getByRole("button", { name: "+" }));
    await user.click(screen.getByRole("button", { name: "2" }));
    await user.click(screen.getByRole("button", { name: "=" }));
    expect(await screen.findByText((_, el) => el?.classList.contains("calc-result") === true && el.textContent === "3")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "+" }));
    await user.click(screen.getByRole("button", { name: "5" }));
    expect(screen.getByLabelText("Expression").textContent?.replace(/\s/g, "")).toContain("3+5");
  });

  it("accepts keyboard input without focusing the expression box", async () => {
    const user = userEvent.setup();
    const evaluateFn = vi.fn().mockResolvedValue({ result: 5 });
    render(<Calculator evaluateFn={evaluateFn} />);

    await user.keyboard("2+3{Enter}");
    expect(evaluateFn).toHaveBeenCalledWith("2+3");
    expect(await screen.findByText((_, el) => el?.classList.contains("calc-result") === true && el.textContent === "5")).toBeInTheDocument();
  });
});
