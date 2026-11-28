// Mirrors HydrationBridge's number helpers (Bridge.swift needs ExpoModulesCore, so the
// logic is duplicated here verbatim to test it with plain swiftc). Keep in sync.
import Foundation

enum BridgeNumbers {
  static func isBool(_ value: Any) -> Bool { CFGetTypeID(value as CFTypeRef) == CFBooleanGetTypeID() }
  static func int(_ value: Any?) -> Int? {
    if let value, isBool(value) { return nil }
    switch value {
    case let i as Int: return i
    case let d as Double where d.isFinite: return Int(d.rounded())
    case let n as NSNumber: return n.intValue
    default: return nil
    }
  }
  static func normalizeNumbers(_ value: Any) -> Any {
    if isBool(value) { return value }
    switch value {
    case let d as Double where d.isFinite && d.rounded() == d && abs(d) < 1e15: return Int(d)
    case let dict as [String: Any]: return dict.mapValues(normalizeNumbers)
    case let arr as [Any]: return arr.map(normalizeNumbers)
    default: return value
    }
  }
}

func runBridgingTests() {
  // What Expo hands us for JS `{ goalMl: 2750, legacyTodayMl: [500, 250] }`.
  let payload: [String: Any] = ["goalMl": 2750.0, "legacyTodayMl": [500.0, 250.0], "flag": true]
  check(BridgeNumbers.int(payload["goalMl"]) == 2750, "Double goal -> Int")
  check((payload["legacyTodayMl"] as? [Any])?.compactMap { BridgeNumbers.int($0) } == [500, 250], "Double array -> [Int]")
  check(BridgeNumbers.int(payload["flag"]) == nil, "Bool is not a number")
  check(BridgeNumbers.int(NSNumber(value: 300)) == 300, "NSNumber -> Int")
  // Merge path: patch -> JSON -> Settings.
  var dict: [String: Any] = [:]
  for (k, v) in ["goalMl": 3100.0, "notificationsEnabled": false, "reminderIntervalMin": 1.0] as [String: Any] {
    dict[k] = BridgeNumbers.normalizeNumbers(v)
  }
  let data = try! JSONSerialization.data(withJSONObject: dict)
  let s = try! JSONDecoder().decode(Settings.self, from: data)
  check(s.goalMl == 3100 && s.notificationsEnabled == false && s.reminderIntervalMin == 1, "merge decodes ints and bools, got \(String(data: data, encoding: .utf8)!)")
}
