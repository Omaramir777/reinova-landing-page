// In-page PDF reader (works on phones, no download needed)
(function () {
  var box = document.getElementById('reader');
  if (!box || !window.pdfjsLib) return;
  var URL_PDF = 'guide/reinova-user-guide.pdf';
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  function fail() {
    box.innerHTML = '<p class="reader-msg">تعذر عرض الدليل هنا. <a href="' + URL_PDF + '">افتحه من هنا</a>.</p>';
  }

  pdfjsLib.getDocument({ url: URL_PDF, disableFontFace: true }).promise.then(function (pdf) {
    return pdf.getPage(1).then(function (first) {
      var vp = first.getViewport({ scale: 1 });
      box.innerHTML = '';
      var holders = [];
      for (var i = 1; i <= pdf.numPages; i++) {
        var holder = document.createElement('div');
        holder.className = 'pdf-page';
        holder.id = 'page-' + i;
        holder.dataset.page = i;
        holder.style.aspectRatio = vp.width + ' / ' + vp.height;
        box.appendChild(holder);
        holders.push(holder);
      }

      function render(holder) {
        if (holder.dataset.done) return;
        holder.dataset.done = '1';
        pdf.getPage(Number(holder.dataset.page)).then(function (page) {
          var base = page.getViewport({ scale: 1 });
          var ratio = Math.min(window.devicePixelRatio || 1, 2);
          var view = page.getViewport({ scale: (holder.clientWidth / base.width) * ratio });
          var canvas = document.createElement('canvas');
          canvas.width = view.width;
          canvas.height = view.height;
          holder.appendChild(canvas);
          page.render({ canvasContext: canvas.getContext('2d'), viewport: view });
        });
      }

      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          entries.forEach(function (e) {
            if (e.isIntersecting) { render(e.target); io.unobserve(e.target); }
          });
        }, { rootMargin: '800px 0px' });
        holders.forEach(function (h) { io.observe(h); });
      } else {
        holders.forEach(render);
      }

      if (/^#page-\d+$/.test(location.hash)) {
        var target = document.querySelector(location.hash);
        if (target) setTimeout(function () { target.scrollIntoView(); }, 300);
      }
    });
  }).catch(fail);
})();
