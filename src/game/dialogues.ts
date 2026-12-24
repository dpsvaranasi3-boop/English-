/** Teacher dialogue banks — varied so interactions never feel repetitive. */

export const WELCOME_LINES = [
  "Good morning! Today, we're going to test how well you've prepared for your Class 10 English examination. Let's see how many questions you can answer correctly!",
  "A very good morning to you! I am Mrs. Anushree Agrawal. Settle in — your English examination begins now. Best of luck!",
  "Welcome to the classroom! First Flight, Footprints Without Feet — everything we've studied together is fair game today. Let's begin!",
  "Good morning, dear student. Take a deep breath. Today's paper will test understanding, not just memory. Ready? Let's go!",
];

export const QUESTION_LINES = [
  "Here's your first question. Read carefully.",
  "Let's start with this one.",
  "Question one, coming up. Think before you choose.",
  "Alright, pay attention — here is your first question.",
];

export const NEXT_QUESTION_LINES = [
  "Next question, please.",
  "Moving on — here's the next one.",
  "Good. Let's continue.",
  "Ready? Here comes the next question.",
  "Stay focused — next question.",
  "Let's keep the momentum going.",
];

export const CORRECT_LINES = [
  "Excellent! That is correct.",
  "Very good! You've got it right.",
  "Spot on! Well done.",
  "Correct! Your preparation is showing.",
  "Wonderful — that's the right answer.",
  "Exactly right. Keep it up!",
  "Perfect! You clearly know this chapter.",
];

export const INCORRECT_LINES = [
  "That's not quite right — but don't worry, let's learn from it.",
  "Unfortunately, that's incorrect. The correct answer is shown below.",
  "Not this time. Read the explanation carefully.",
  "Incorrect — but mistakes are the best teachers. Take a look.",
  "Hmm, that's not the answer. Let's see why.",
];

export const STREAK_LINES = [
  "Impressive streak! You're on fire today.",
  "Three in a row — outstanding focus!",
  "What a run! Keep this up.",
  "You're building a wonderful streak!",
];

export const ENCOURAGEMENT_LINES = [
  "You're doing well — keep going!",
  "Stay calm and trust your preparation.",
  "Take your time and read every option.",
  "Deep breath — you've studied this.",
  "Believe in yourself; you've done the hard work.",
];

export const ROUND_END_LINES = [
  "Well done! You've completed today's examination. But remember, understanding the chapters is more important than simply memorising the answers.",
  "That's the end of the round — good effort! Revise the explanations for the ones you missed, and you'll be even stronger next time.",
  "Examination complete! Every question you got wrong is an opportunity. Go back to those chapters, and you'll master them soon.",
  "Thank you for your sincere effort. Knowledge grows by practice — keep revising, and the board exam will hold no surprises.",
];

export function pick(list: string[], avoid?: string): string {
  if (list.length === 0) return '';
  let choice = list[Math.floor(Math.random() * list.length)];
  if (avoid && list.length > 1) {
    let guard = 0;
    while (choice === avoid && guard++ < 8) choice = list[Math.floor(Math.random() * list.length)];
  }
  return choice;
}

export const MODE_INTROS: Record<string, string> = {
  'full-exam':
    "This is the Full Exam — thirty questions drawn from the entire syllabus. One hundred points per correct answer, plus streak bonuses. Begin!",
  chapter:
    "Chapter practice! Every question here comes from the chapter you chose. Master it completely.",
  pyq:
    "The PYQ Challenge — questions modelled on actual CBSE board papers, each labelled with its year. Show me what past papers demand.",
  'teacher-challenge':
    "Teacher Challenge! The questions will start easy and grow harder as you prove yourself. Only the prepared will survive the final stretch!",
  'quick-revision':
    "Quick Revision — ten questions, fresh from the syllabus. A fast test of your overall readiness.",
};
