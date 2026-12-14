(function () {
  try {
    var saved = localStorage.getItem('tf_theme');
    if (saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {
    /* storage may be blocked; default to light */
  }
})();
