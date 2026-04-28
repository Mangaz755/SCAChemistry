(() => {
  const data = window.chemistryContent || (typeof chemistryContent !== 'undefined' ? chemistryContent : null);
  if (!data) return;

  const findGrade = (gradeId) => data.grades.find((grade) => grade.id === gradeId);
  const findChapter = (grade, chapterId) => grade ? grade.chapters.find((chapter) => chapter.id === chapterId) : null;
  const topicHref = (gradeId, chapterId, topicId) => `topic.html?grade=${encodeURIComponent(gradeId)}&chapter=${encodeURIComponent(chapterId)}&topic=${encodeURIComponent(topicId)}`;

  const params = new URLSearchParams(window.location.search);
  const gradeId = params.get('grade');
  const chapterId = params.get('chapter');
  const grade = findGrade(gradeId);
  const chapter = findChapter(grade, chapterId);
  const topicGrid = document.getElementById('topicGrid');
  const fallback = document.getElementById('chapterFallback');

  if (!grade || !chapter || !topicGrid) {
    if (fallback) fallback.hidden = false;
    return;
  }

  const gradeHref = `${grade.id}.html`;
  document.title = `${chapter.title} | ${grade.label} | Сатылай талдау`;

  document.getElementById('backToGrade').href = gradeHref;
  document.getElementById('crumbGradeLink').href = gradeHref;
  document.getElementById('crumbGradeLink').textContent = grade.label;
  document.getElementById('crumbChapterCurrent').textContent = chapter.title;
  document.getElementById('pageGradeChip').textContent = grade.label;
  document.getElementById('pageChapterTitle').textContent = chapter.title;

  topicGrid.innerHTML = chapter.topics.map((topic, index) => `
    <a class="route-card route-row-card" href="${topicHref(grade.id, chapter.id, topic.id)}">
      <span class="route-card-index">${String(index + 1).padStart(2, '0')}</span>
      <strong>${topic.title}</strong>
      <span class="route-card-action">Ашу</span>
    </a>
  `).join('');
})();
