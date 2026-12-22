$.get("nav.html", function(data){
  $("#nav-placeholder").replaceWith(data);
});
$.get("footer.html", function(data){
  $("#footer-placeholder").replaceWith(data);
});

// Native fragment links provide shareable URLs and browser history entries.
(function () {
  var categories = document.getElementById("project-categories");
  if (!categories) return;

  var files = {
    "show-all": "projects-show-all.html",
    "applied-ai": "projects-data.html",
    "web-development": "projects-webdev.html",
    "animation": "projects-animation.html",
    "firmware": "projects-firmware.html"
  };
  var allProjects = document.getElementById("project-placeholder").outerHTML;
  var requestNumber = 0;
  var pendingRequest;

  function selectCategory() {
    var category = window.location.hash.slice(1);
    // Preserve the earlier category ID as an alias; empty/unknown hashes show all.
    if (category === "data" || category === "ai-data" || category === "computer-vision") category = "applied-ai";
    if (!Object.prototype.hasOwnProperty.call(files, category)) category = "show-all";

    var currentRequest = ++requestNumber;
    if (pendingRequest) pendingRequest.abort();
    pendingRequest = null;

    $(categories).find("a").each(function () {
      var selected = this.getAttribute("href") === "#" + category;
      $(this).parent().toggleClass("active", selected);
      if (selected) this.setAttribute("aria-current", "true");
      else this.removeAttribute("aria-current");
    });

    if (category === "show-all") {
      $("#project-placeholder").replaceWith(allProjects);
      return;
    }

    $("#project-placeholder").replaceWith(
      '<div id="project-placeholder" aria-busy="true"><div class="col-md-10" role="status">Loading projects…</div></div>'
    );
    pendingRequest = $.get(files[category])
      .done(function (data) {
        // A slower previous request must never overwrite the selected category.
        if (currentRequest === requestNumber) $("#project-placeholder").replaceWith(data);
      })
      .fail(function (request, status) {
        if (status !== "abort" && currentRequest === requestNumber) {
          $("#project-placeholder").replaceWith(
            '<div id="project-placeholder"><div class="col-md-10" role="alert">Projects could not be loaded. Please reload the page to try again.</div></div>'
          );
        }
      });
  }

  window.addEventListener("hashchange", selectCategory);
  selectCategory();
})();
