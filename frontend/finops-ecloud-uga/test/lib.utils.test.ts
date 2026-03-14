import { cn } from "@/lib/utils";

describe("lib/utils", () => {
  describe("cn - class name utility", () => {
    it("combines single class", () => {
      const result = cn("px-2");
      expect(result).toContain("px-2");
    });

    it("combines multiple classes", () => {
      const result = cn("px-2", "py-1", "text-sm");
      expect(result).toContain("px-2");
      expect(result).toContain("py-1");
      expect(result).toContain("text-sm");
    });

    it("handles conditional classes with object notation", () => {
      const result = cn({
        "px-2": true,
        "py-1": false,
      });
      expect(result).toContain("px-2");
      expect(result).not.toContain("py-1");
    });

    it("removes duplicates", () => {
      const result = cn("px-2 text-base", "px-4 text-sm");
      expect(result).toContain("px-4");
      expect(result).toContain("text-sm");
    });
  });
});
