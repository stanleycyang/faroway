import {
  applyIosDeploymentTargetClamp,
  DEFAULT_MIN_IOS_DEPLOYMENT_TARGET,
} from '../../plugins/withIosDeploymentTarget';

const SAMPLE_PODFILE = `target 'Faroway' do
  use_expo_modules!

  post_install do |installer|
    react_native_post_install(
      installer,
      config[:reactNativePath],
      :mac_catalyst_enabled => false,
    )
  end
end
`;

describe('withIosDeploymentTarget plugin', () => {
  it('injects an idempotent Xcode 27+ Pods deployment target clamp inside post_install', () => {
    const once = applyIosDeploymentTargetClamp(SAMPLE_PODFILE);
    expect(once).toContain('# Faroway Xcode 27+ iOS deployment target clamp');
    expect(once).toContain(`Gem::Version.new('${DEFAULT_MIN_IOS_DEPLOYMENT_TARGET}')`);
    expect(once).toContain('installer.pods_project');
    expect(once).toContain('result.resource_bundle_targets');
    expect(once.indexOf('# Faroway Xcode 27+ iOS deployment target clamp')).toBeGreaterThan(
      once.indexOf('post_install do |installer|')
    );

    const twice = applyIosDeploymentTargetClamp(once);
    expect(twice).toBe(once);
  });

  it('throws a clear error if the Podfile post_install anchor is missing', () => {
    expect(() => applyIosDeploymentTargetClamp("target 'Faroway' do\nend\n")).toThrow(
      /post_install anchor missing/
    );
  });
});
