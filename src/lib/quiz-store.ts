export type QuizQuestion = {
  question: string;
  options: string[];
  answer: number;
  topic: string;
  explanation?: string;
};

export type TopicScore = { topic: string; correct: number; total: number };

const KEY = "sv.quizStats";

type Stats = Record<string, { correct: number; total: number }>;

function read(): Stats {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Stats;
  } catch {
    return {};
  }
}

export function recordAttempt(topic: string, correct: boolean) {
  const stats = read();
  const entry = stats[topic] ?? { correct: 0, total: 0 };
  entry.total += 1;
  if (correct) entry.correct += 1;
  stats[topic] = entry;
  window.localStorage.setItem(KEY, JSON.stringify(stats));
}

export function getTopicScores(): TopicScore[] {
  return Object.entries(read())
    .map(([topic, v]) => ({ topic, ...v }))
    .sort((a, b) => a.correct / a.total - b.correct / b.total);
}

/** Topics where the student scores below 60% — used to target the next quiz. */
export function getWeakTopics(limit = 5): string[] {
  return getTopicScores()
    .filter((t) => t.total >= 1 && t.correct / t.total < 0.6)
    .slice(0, limit)
    .map((t) => t.topic);
}

export function resetStats() {
  window.localStorage.removeItem(KEY);
}
