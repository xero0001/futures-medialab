import type { ReactNode } from "react";
import {
  StatusBadge,
  type StatusTone,
} from "../_components/workspace/status-badge";

const tones: Record<string, StatusTone> = {
  received: "blue",
  submitted: "blue",
  review: "blue",
  shortlisted: "blue",
  brand_pending: "amber",
  partially_confirmed: "amber",
  selected: "green",
  accepted: "green",
  confirmed: "green",
  not_selected: "red",
  rejected: "red",
  canceled: "red",
};

export function ApplicationStatusBadge({
  status,
  children,
}: {
  status: string;
  children: ReactNode;
}) {
  return (
    <StatusBadge tone={tones[status.toLowerCase()] ?? "neutral"}>
      {children}
    </StatusBadge>
  );
}
