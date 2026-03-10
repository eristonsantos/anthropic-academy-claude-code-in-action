import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { ToolCallBadge } from "../ToolCallBadge";

describe("ToolCallBadge", () => {
  describe("str_replace_editor", () => {
    it("shows 'Creating <filename>' for create command", () => {
      render(
        <ToolCallBadge
          toolName="str_replace_editor"
          args={{ command: "create", path: "/src/components/Button.tsx" }}
          isDone={false}
        />
      );
      expect(screen.getByText("Creating Button.tsx")).toBeTruthy();
    });

    it("shows 'Editing <filename>' for str_replace command", () => {
      render(
        <ToolCallBadge
          toolName="str_replace_editor"
          args={{ command: "str_replace", path: "/src/App.tsx" }}
          isDone={false}
        />
      );
      expect(screen.getByText("Editing App.tsx")).toBeTruthy();
    });

    it("shows 'Editing <filename>' for insert command", () => {
      render(
        <ToolCallBadge
          toolName="str_replace_editor"
          args={{ command: "insert", path: "/src/index.ts" }}
          isDone={false}
        />
      );
      expect(screen.getByText("Editing index.ts")).toBeTruthy();
    });

    it("shows 'Reading <filename>' for view command", () => {
      render(
        <ToolCallBadge
          toolName="str_replace_editor"
          args={{ command: "view", path: "/src/utils.ts" }}
          isDone={false}
        />
      );
      expect(screen.getByText("Reading utils.ts")).toBeTruthy();
    });
  });

  describe("file_manager", () => {
    it("shows 'Deleting <filename>' for delete command", () => {
      render(
        <ToolCallBadge
          toolName="file_manager"
          args={{ command: "delete", path: "/src/old-component.tsx" }}
          isDone={false}
        />
      );
      expect(screen.getByText("Deleting old-component.tsx")).toBeTruthy();
    });

    it("shows 'Renaming <filename> to <newFilename>' for rename command", () => {
      render(
        <ToolCallBadge
          toolName="file_manager"
          args={{
            command: "rename",
            path: "/src/Foo.tsx",
            new_path: "/src/Bar.tsx",
          }}
          isDone={false}
        />
      );
      expect(screen.getByText("Renaming Foo.tsx to Bar.tsx")).toBeTruthy();
    });
  });

  describe("loading state", () => {
    it("shows spinner when not done", () => {
      const { container } = render(
        <ToolCallBadge
          toolName="str_replace_editor"
          args={{ command: "create", path: "/src/Card.tsx" }}
          isDone={false}
        />
      );
      expect(container.querySelector(".animate-spin")).toBeTruthy();
      expect(container.querySelector(".bg-emerald-500")).toBeNull();
    });

    it("shows green dot when done", () => {
      const { container } = render(
        <ToolCallBadge
          toolName="str_replace_editor"
          args={{ command: "create", path: "/src/Card.tsx" }}
          isDone={true}
        />
      );
      expect(container.querySelector(".bg-emerald-500")).toBeTruthy();
      expect(container.querySelector(".animate-spin")).toBeNull();
    });
  });

  describe("unknown tool", () => {
    it("falls back to raw tool name", () => {
      render(
        <ToolCallBadge
          toolName="some_other_tool"
          args={{ path: "/foo.ts" }}
          isDone={false}
        />
      );
      expect(screen.getByText("some_other_tool")).toBeTruthy();
    });
  });
});
