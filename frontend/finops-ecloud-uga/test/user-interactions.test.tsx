import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Demo component for user interaction testing
function FormComponent() {
  const [input, setInput] = React.useState("");
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      setSubmitted(true);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Enter text"
      />
      <Button type="submit">Submit</Button>
      {submitted && <p>Form submitted with: {input}</p>}
    </form>
  );
}

describe("User interactions with userEvent", () => {
  it("types text into input", async () => {
    const user = userEvent.setup();
    render(<FormComponent />);

    const input = screen.getByPlaceholderText("Enter text") as HTMLInputElement;
    await user.type(input, "Hello World");

    expect(input.value).toBe("Hello World");
  });

  it("submits form on button click", async () => {
    const user = userEvent.setup();
    render(<FormComponent />);

    const input = screen.getByPlaceholderText("Enter text");
    const submitButton = screen.getByRole("button", { name: /submit/i });

    await user.type(input, "Test Input");
    await user.click(submitButton);

    expect(screen.getByText(/Form submitted with: Test Input/)).toBeInTheDocument();
  });

  it("does not submit empty form", async () => {
    const user = userEvent.setup();
    render(<FormComponent />);

    const submitButton = screen.getByRole("button", { name: /submit/i });
    await user.click(submitButton);

    expect(screen.queryByText(/Form submitted/)).not.toBeInTheDocument();
  });

  it("has accessible form controls", () => {
    render(<FormComponent />);

    const input = screen.getByPlaceholderText("Enter text");
    const submitButton = screen.getByRole("button");

    expect(input).toBeInTheDocument();
    expect(submitButton).toBeInTheDocument();
  });
});
