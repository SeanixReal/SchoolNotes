/** Add subjects here; only publish entries backed by real lesson content. */
export const subjects = [
  {
    id: 'feedback-control',
    title: 'Feedback & Control',
    description: 'Understand systems, follow signals, and see how feedback changes behavior.',
    icon: 'network',
    lessons: [
      { id: 'block-diagram-reduction', title: 'Block diagram reduction', week: 4, description: 'Visual notes, eight reduction rules, guided examples, and a practice quiz.', route: 'lesson' },
    ],
  },
  {
    id: 'logic-circuit-design',
    title: 'Logic Circuit & Design',
    description: 'Build truth tables, simplify Boolean expressions, and make K-map patterns click.',
    icon: 'layers',
    lessons: [
      { id:'karnaugh-maps', title:'Karnaugh maps & Boolean logic', kind:'Interactive study tools', description:'Four 5-variable layouts, review notes, generated quizzes, and truth-table practice.', route:'logic/explorer' },
    ],
  },
];
