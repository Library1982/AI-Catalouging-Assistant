{{flutter_js}}
{{flutter_build_config}}

// Keep the compiled cart and the export helper on the same release.
const release = new URL(document.currentScript.src).searchParams.get('v');
for (const build of _flutter.buildConfig.builds) {
  if (build.mainJsPath && release) build.mainJsPath += '?v=' + encodeURIComponent(release);
}
_flutter.loader.load();
