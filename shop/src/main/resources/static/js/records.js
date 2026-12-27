const page = crud({
  url: '/api/admin/notes',
  query: () => dateQuery(),
  defaults: f => f.elements.noteDate.value = today(),
  fill: (f, r) => fillFields(f, r, ['noteDate', 'title', 'content']),
  body: formData,
  item: r => {
    const li = row(r.title, `${r.noteDate}\n${r.content}`);
    li.querySelector('small').style.whiteSpace = 'pre-line';
    return li;
  }
});
watchPeriod(page.load);
page.load();
