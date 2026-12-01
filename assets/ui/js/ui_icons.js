/* Juan to Thai — Professional SVG Icon Helper (zero emojis) */
window.uiIcon = function(name, cls) {
  var c = "ui-ico ui-ico-tint" + (cls ? " " + cls : "");
  return '<img src="./assets/ui/icons/' + name + '.svg" alt="" class="' + c + '" aria-hidden="true">';
};
