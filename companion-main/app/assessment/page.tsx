"use client";

import { useEffect, useState } from "react";
import { BarChart3, CheckCircle } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import AssessmentCard from "@/components/AssessmentCard";
import { supabase } from "@/lib/supabaseClient";
import { useAuthGuard } from "@/hooks/useAuthGuard";

const QUESTIONS = [
  { id: 1, text: "I often feel overwhelmed by my thoughts." },
  { id: 2, text: "I often feel sad or low without a clear reason." },
  { id: 3, text: "I often feel anxious, tense, or restless." },
  { id: 4, text: "I struggle to enjoy things I used to enjoy." },
  { id: 5, text: "I feel tired or emotionally drained even after resting." },
  { id: 6, text: "I find it hard to focus or concentrate." },
  { id: 7, text: "I often feel like I am not good enough." },
  { id: 8, text: "I feel lonely or disconnected from others." },
  { id: 9, text: "I tend to overthink even small things." },
  {
    id: 10,
    text: "I avoid tasks because they feel mentally or emotionally heavy.",
  },
  {
    id: 11,
    text: "My body often feels physically tense (tight chest, shoulders, or restlessness).",
  },
  {
    id: 12,
    text: "My sleep pattern has been irregular recently.",
  },
  { id: 13, text: "I get irritated or frustrated more than usual." },
  {
    id: 14,
    text: "I often feel like I am losing control over my emotions.",
  },
  {
    id: 15,
    text: "Recently, I have had thoughts of giving up.",
  },
] as const;

type AssessmentQuestion = (typeof QUESTIONS)[number];

const STRESS_OVERLOAD_IDS = [1, 3, 9, 13] as const;
const EMOTIONAL_LOW_IDS = [2, 4, 5, 7, 15] as const;
const ANXIETY_IDS = [3, 9, 11] as const;
const COGNITIVE_FATIGUE_IDS = [6, 10, 12] as const;
const SOCIAL_DISCONNECTION_IDS = [8] as const;

interface AssessmentRecord {
  created_at: string;
  answers: Record<number, number>;
  score?: number;
}


interface DomainScores {
  stressOverload: number | null;
  emotionalLow: number | null;
  anxiety: number | null;
  cognitiveFatigue: number | null;
  socialDisconnection: number | null;
}

function computeDomainScore(
  questionIds: readonly number[],
  responses: Record<number, number>
): number | null {
  const vals = questionIds
    .map((id) => responses[id])
    .filter((v): v is number => v !== undefined);

  if (!vals.length) return null;

  // map 1–7 → severity 7–1 (1 = “strongly agree / high distress”)
  const severities = vals.map((v) => 8 - v); // 1..7
  const sum = severities.reduce((a, b) => a + b, 0);
  return sum / severities.length; // 1..7
}

function labelDomain(score: number | null): string {
  if (score === null) return "Not enough data";
  if (score < 2.5) return "Mild";
  if (score < 4.5) return "Moderate";
  return "High";
}

export default function AssessmentPage() {
  const { user, loading } = useAuthGuard();
  const [responses, setResponses] = useState<Record<number, number>>({});
  const [history, setHistory] = useState<AssessmentRecord[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedScore, setCompletedScore] = useState<number | null>(null);
  const [completedDomains, setCompletedDomains] = useState<DomainScores | null>(
    null
  );

  useEffect(() => {
    if (!user) return;
    supabase
      .from("assessments")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setHistory(data || []));
  }, [user]);

  const handleSelect = (questionId: number, value: number) => {
    setResponses((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
  if (!user) return;
  setIsSubmitting(true);

  try {
    const answeredValues = QUESTIONS.map((q) => responses[q.id]).filter(
      (v): v is number => v !== undefined
    );
    const totalScore = answeredValues.reduce((sum, val) => sum + val, 0);
    const maxScore = QUESTIONS.length * 7;
    const percentage = Math.round((totalScore / maxScore) * 100);

    const domainScores: DomainScores = {
      stressOverload: computeDomainScore(STRESS_OVERLOAD_IDS, responses),
      emotionalLow: computeDomainScore(EMOTIONAL_LOW_IDS, responses),
      anxiety: computeDomainScore(ANXIETY_IDS, responses),
      cognitiveFatigue: computeDomainScore(COGNITIVE_FATIGUE_IDS, responses),
      socialDisconnection: computeDomainScore(
        SOCIAL_DISCONNECTION_IDS,
        responses
      ),
    };

    const payload = {
      user_id: user.id,
       answers: responses, 
       score: percentage, // make sure `responses` column in Supabase is json/jsonb
    };

    const { error } = await supabase.from("assessments").insert(payload);

    if (error) {
      console.error("Assessment insert error:", error);
      alert("Could not save assessment: " + error.message);
      return; // ⬅️ stop here if failed
    }

    setCompletedScore(percentage);
    setCompletedDomains(domainScores);
    setHistory((prev) => [
      { ...payload, created_at: new Date().toISOString() },
      ...prev,
    ]);
  } finally {
    setIsSubmitting(false);
  }
};


  const resetAssessment = () => {
    setResponses({});
    setCompletedScore(null);
    setCompletedDomains(null);
  };

  const allAnswered = QUESTIONS.every(
    (q) => responses[q.id] !== undefined
  );

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <p className="text-textdark/70">Loading assessment...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <PageHeader
          title="Wellness Assessment"
          subtitle="Use this quick check-in to see where your mind and body are carrying the most weight right now."
          icon={<BarChart3 className="h-8 w-8" />}
        />
{/* under PageHeader in app/chat/page.tsx */}
<p className="mt-1 text-[11px] text-textdark/50">
  If something feels off, try logging out and
  logging back in. That refreshes your secure session.
</p>

        {completedScore !== null ? (
          <div className="bg-white rounded-soft-lg shadow-medium p-8 border border-beige/30 fade-in space-y-6">
            <div className="text-center">
              <CheckCircle className="h-16 w-16 text-bluegrey mx-auto mb-4" />
              <h2 className="text-3xl font-serif font-semibold text-textdark mb-2">
                Assessment complete
              </h2>
              <p className="text-textdark/80 mb-2">
                Your current balance score:
              </p>
              <p className="text-3xl font-bold text-bluegrey mb-4">
                {completedScore}%
              </p>
              <p className="text-sm text-textdark/70 max-w-xl mx-auto">
                Higher scores mean your system is coping relatively well overall.
                Lower scores suggest your mind and body are carrying more strain
                right now.
              </p>
            </div>

            {completedDomains && (
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div className="border border-beige/40 rounded-soft p-3">
                  <p className="font-semibold text-textdark">
                    Stress overload
                  </p>
                  <p className="text-textdark/70">
                    {labelDomain(completedDomains.stressOverload)}
                  </p>
                </div>
                <div className="border border-beige/40 rounded-soft p-3">
                  <p className="font-semibold text-textdark">
                    Emotional low / depression
                  </p>
                  <p className="text-textdark/70">
                    {labelDomain(completedDomains.emotionalLow)}
                  </p>
                </div>
                <div className="border border-beige/40 rounded-soft p-3">
                  <p className="font-semibold text-textdark">
                    Anxiety & restlessness
                  </p>
                  <p className="text-textdark/70">
                    {labelDomain(completedDomains.anxiety)}
                  </p>
                </div>
                <div className="border border-beige/40 rounded-soft p-3">
                  <p className="font-semibold text-textdark">
                    Cognitive fatigue
                  </p>
                  <p className="text-textdark/70">
                    {labelDomain(completedDomains.cognitiveFatigue)}
                  </p>
                </div>
                <div className="border border-beige/40 rounded-soft p-3">
                  <p className="font-semibold text-textdark">
                    Social connection
                  </p>
                  <p className="text-textdark/70">
                    {labelDomain(completedDomains.socialDisconnection)}
                  </p>
                </div>
              </div>
            )}

            <div className="text-center">
              <button
                onClick={resetAssessment}
                className="px-6 py-3 rounded-soft bg-bluegrey text-white shadow-soft hover:bg-bluegrey/90 transition-smooth"
              >
                Take again
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <AssessmentCard
              questions={QUESTIONS}
              responses={responses}
              onSelect={handleSelect}
            />

            <div className="flex justify-end">
              <button
                disabled={!allAnswered || isSubmitting}
                onClick={handleSubmit}
                className="px-6 py-3 rounded-soft bg-bluegrey text-white shadow-soft disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Submit
              </button>
            </div>
          </div>
        )}

         <section className="bg-white rounded-soft-lg shadow-medium p-6 border border-beige/30">
            <h3 className="text-xl font-serif font-semibold text-textdark mb-4">
              Previous assessments
            </h3>
            {history.length === 0 ? (
              <p className="text-sm text-textdark/60">
                You haven't taken an assessment yet.
              </p>
            ) : (
              <ul className="space-y-3">
                {history.map((assessment) => (
                  <li
                    key={assessment.created_at}
                    className="flex items-center justify-between border border-beige/40 rounded-soft px-4 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-textdark">
                        {new Date(assessment.created_at).toLocaleString()}
                      </p>
                      <p className="text-xs text-textdark/60">
                        {Object.keys(assessment.answers || {}).length} responses
                      </p>
                    </div>
                    <span className="text-lg font-semibold text-bluegrey">
                      {Math.round(
                        (Object.values(assessment.answers || {}).reduce(
                          (sum, v) => sum + (v || 0),
                          0
                        ) /
                          (QUESTIONS.length * 7)) * 100
                      )}
                      %
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

      </div>
    </div>
  );
}
