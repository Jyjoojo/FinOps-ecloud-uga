describe("Test environment setup", () => {
  it("has testing-library/jest-dom loaded", () => {
    const element = document.createElement("div");
    document.body.appendChild(element);
    expect(element).toBeInTheDocument();
    document.body.removeChild(element);
  });

  it("has ResizeObserver mocked", () => {
    expect(typeof window.ResizeObserver).toBe("function");
  });

  it("can create a mock ResizeObserver instance", () => {
    const observer = new window.ResizeObserver(() => {});
    expect(observer).toBeDefined();
    expect(observer.observe).toBeDefined();
    expect(observer.disconnect).toBeDefined();
  });
});
