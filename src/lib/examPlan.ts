export function dateKey(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

export function buildPlan(
  lines: string,
  exam: string,
  minutes: number,
  today = dateKey(),
) {
  const topics = [
    ...new Set(
      lines
        .split(/\r?\n/)
        .map((t) => t.trim())
        .filter(Boolean),
    ),
  ];
  const start = Date.parse(today);
  const days = (Date.parse(exam) - start) / 86400000;
  if (
    !Number.isInteger(days) ||
    days < 1 ||
    days > 365 ||
    !topics.length ||
    topics.length > 60 ||
    !Number.isInteger(minutes) ||
    minutes < 10 ||
    minutes > 300
  )
    return [];
  // Keep the final day for recall when the student has more than one day.
  const slots = Math.min(topics.length, Math.max(1, days - 1));
  const plan = Array.from({ length: slots }, (_, i) => {
    const date = new Date(
      start + Math.floor((i * Math.max(days - 1, 1)) / slots) * 86400000,
    )
      .toISOString()
      .slice(0, 10);
    const chunk = topics.slice(
      Math.floor((i * topics.length) / slots),
      Math.floor(((i + 1) * topics.length) / slots),
    );
    return { date, topics: chunk, minutes, review: false };
  });
  if (days > 1)
    plan.push({
      date: new Date(start + (days - 1) * 86400000).toISOString().slice(0, 10),
      topics: [],
      minutes,
      review: true,
    });
  return plan;
}
