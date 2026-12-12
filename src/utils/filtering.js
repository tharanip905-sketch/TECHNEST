export function filterProjects(projects, { search = '', category = 'All', status = 'All' } = {}) {
  const q = search.trim().toLowerCase();

  return projects.filter((project) => {
    const matchesCategory = category === 'All' || project.category === category;
    const matchesStatus = status === 'All' || project.status === status;

    if (!matchesCategory || !matchesStatus) {
      return false;
    }

    if (!q) {
      return true;
    }

    const haystack = [
      project.title,
      project.short_description,
      project.category,
      project.status,
      ...(Array.isArray(project.technologies) ? project.technologies : []),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(q);
  });
}

export function filterPosters(posters, { search = '', category = 'All' } = {}) {
  const q = search.trim().toLowerCase();

  return posters.filter((poster) => {
    const matchesCategory = category === 'All' || poster.category === category;
    if (!matchesCategory) {
      return false;
    }
    if (!q) {
      return true;
    }
    const haystack = [poster.title, poster.description, poster.category]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}
