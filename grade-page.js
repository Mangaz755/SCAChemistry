(() => {
  const data = window.chemistryContent || (typeof chemistryContent !== 'undefined' ? chemistryContent : null);
  if (!data) return;

  const findGrade = (gradeId) => data.grades.find((grade) => grade.id === gradeId);
  const chapterHref = (gradeId, chapterId) => `chapter.html?grade=${encodeURIComponent(gradeId)}&chapter=${encodeURIComponent(chapterId)}`;

  const gradeId = document.body.dataset.gradeId;
  const grade = findGrade(gradeId);
  const chapterGrid = document.getElementById('chapterGrid');
  const fallback = document.getElementById('gradeFallback');

  if (!grade || !chapterGrid) {
    if (fallback) fallback.hidden = false;
    return;
  }

  const titleNode = document.getElementById('pageGradeTitle');
  const routeTitleNode = document.getElementById('routeSectionTitle');

  document.title = `${grade.label} | Сатылай талдау`;
  if (titleNode) titleNode.textContent = grade.label;
  if (routeTitleNode) routeTitleNode.textContent = `${grade.label} тараулары`;

  chapterGrid.innerHTML = grade.chapters.map((chapter, index) => `
    <a class="route-card route-row-card" href="${chapterHref(grade.id, chapter.id)}">
      <span class="route-card-index">${String(index + 1).padStart(2, '0')}</span>
      <strong>${chapter.title}</strong>
      <span class="route-card-action">Ашу</span>
    </a>
  `).join('');
})();
