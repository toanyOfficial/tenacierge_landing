"use client";

import { useId, useState } from "react";

function FaqItem({ question, answer, index }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <article className="faq t-acc" data-open={open}>
      <h3>
        <button
          className="faq-trigger t-acc-head"
          id={`${id}-trigger`}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="faq-index" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span>{question}</span>
          <span className="faq-toggle" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </h3>
      <div
        className="t-acc-panel"
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-trigger`}
        inert={!open}
        aria-hidden={!open}
      >
        <div className="t-acc-panel-inner">
          <p>{answer}</p>
        </div>
      </div>
    </article>
  );
}

export default function FaqAccordion({ items }) {
  return (
    <div className="faq-list">
      {items.map(([question, answer], index) => (
        <FaqItem
          key={question}
          question={question}
          answer={answer}
          index={index}
        />
      ))}
    </div>
  );
}
