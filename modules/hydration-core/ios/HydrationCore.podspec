Pod::Spec.new do |s|
  s.name           = 'HydrationCore'
  s.version        = '1.0.0'
  s.summary        = 'Hydration store, reminders and widget bridge'
  s.description    = 'Native core shared with the widget extension (targets/widget/Core holds per-file symlinks to Core/).'
  s.license        = 'MIT'
  s.author         = 'Felipe Nunes'
  s.homepage       = 'https://github.com/felipennunes04'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.frameworks = 'UserNotifications', 'WidgetKit', 'HealthKit', 'StoreKit'

  s.source_files = '*.swift', 'Core/*.swift'
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }
end
