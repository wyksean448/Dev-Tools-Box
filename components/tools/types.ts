import { ComponentType } from "react";

export interface ToolDefinition {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  Component: ComponentType;
}
