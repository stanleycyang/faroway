const { withPodfile } = require('expo/config-plugins');

const MARKER = '# Faroway Xcode 27+ iOS deployment target clamp';
const DEFAULT_MIN_IOS_DEPLOYMENT_TARGET = '15.1';

function buildPostInstallSnippet(indent, minTarget) {
  const pad = `${indent}  `;
  return [
    `${pad}${MARKER}`,
    `${pad}min_ios_target = Gem::Version.new('${minTarget}')`,
    `${pad}clamp_ios_deployment_target = lambda do |build_config|`,
    `${pad}  current = build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'].to_s.strip`,
    `${pad}  if current.empty? || (Gem::Version.correct?(current) && Gem::Version.new(current) < min_ios_target)`,
    `${pad}    build_config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '${minTarget}'`,
    `${pad}  end`,
    `${pad}end`,
    `${pad}([installer.pods_project] + installer.generated_projects).uniq.each do |project|`,
    `${pad}  project.build_configurations.each(&clamp_ios_deployment_target)`,
    `${pad}  project.targets.each do |target|`,
    `${pad}    target.build_configurations.each(&clamp_ios_deployment_target)`,
    `${pad}  end`,
    `${pad}end`,
    `${pad}installer.target_installation_results.pod_target_installation_results.each_value do |result|`,
    `${pad}  result.resource_bundle_targets.each do |bundle_target|`,
    `${pad}    bundle_target.build_configurations.each(&clamp_ios_deployment_target)`,
    `${pad}  end`,
    `${pad}end`,
  ].join('\n');
}

function applyIosDeploymentTargetClamp(contents, minTarget = DEFAULT_MIN_IOS_DEPLOYMENT_TARGET) {
  if (contents.includes(MARKER)) return contents;
  const anchorRegex = /^([ \t]*)(post_install do \|installer\|[ \t]*)$/m;
  const match = contents.match(anchorRegex);
  if (!match) {
    throw new Error(
      'Cannot configure iOS deployment target clamp: Expo Podfile post_install anchor missing.'
    );
  }
  const indent = match[1];
  const snippet = buildPostInstallSnippet(indent, minTarget);
  return contents.replace(anchorRegex, `$1$2\n${snippet}`);
}

// Xcode 27+ rejects Pods resource/privacy bundle targets whose IPHONEOS_DEPLOYMENT_TARGET
// is below 15.0. React Native's react_native_post_install only updates native_target and
// skips resource_bundle_targets (Sentry, GoogleSignIn, GTMSessionFetcher, AppAuth,
// Promises, RNCAsyncStorage, etc.). Clamp all Pods targets/configs to >= 15.1.
module.exports = function withIosDeploymentTarget(config, options = {}) {
  const minTarget = options.minTarget || DEFAULT_MIN_IOS_DEPLOYMENT_TARGET;
  return withPodfile(config, (mod) => {
    mod.modResults.contents = applyIosDeploymentTargetClamp(mod.modResults.contents, minTarget);
    return mod;
  });
};
module.exports.applyIosDeploymentTargetClamp = applyIosDeploymentTargetClamp;
module.exports.DEFAULT_MIN_IOS_DEPLOYMENT_TARGET = DEFAULT_MIN_IOS_DEPLOYMENT_TARGET;
