import { Check } from "lucide-react";
import type { Locale } from "../landing-copy";
import { productionText } from "./production-shared";
import styles from "./campaign-steps.module.css";

type CampaignStepsProps = {
  locale: Locale;
  labels: string[];
  /** One-based step. A canceled campaign has no current step. */
  step: number | null;
  complete?: boolean;
  note: string;
};

export function CampaignSteps({
  locale,
  labels,
  step,
  complete,
  note,
}: CampaignStepsProps) {
  const t = productionText(locale);
  const title = t("진행 상황", "Campaign progress", "活动进度");
  const status =
    step === null
      ? t("취소", "Canceled", "已取消")
      : complete
        ? t("완료", "Completed", "已完成")
        : `${step} / ${labels.length}`;
  return (
    <section className={styles.panel} aria-label={title}>
      <div className={styles.heading}>
        <h2>{title}</h2>
        <span>{status}</span>
      </div>
      <ol className={styles.steps} role="list" aria-label={title}>
        {labels.map((label, index) => {
          const done = complete || (step !== null && index + 1 < step);
          const current = !complete && index + 1 === step;
          return (
            <li
              key={label}
              data-state={done ? "done" : current ? "current" : "pending"}
              aria-current={current ? "step" : undefined}
            >
              <span className={styles.marker} aria-hidden="true">
                {done && <Check size={14} strokeWidth={3} />}
              </span>
              <span className={styles.label}>
                {label}
                {done && (
                  <span className={styles.srOnly}>
                    {" "}
                    · {t("완료", "Completed", "已完成")}
                  </span>
                )}
              </span>
              {current && <p className={styles.inlineNote}>{note}</p>}
            </li>
          );
        })}
      </ol>
      <p
        className={
          step !== null && !complete ? styles.desktopNote : styles.note
        }
      >
        {note}
      </p>
    </section>
  );
}
