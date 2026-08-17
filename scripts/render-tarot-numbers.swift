import AppKit
import Foundation

guard CommandLine.arguments.count == 4 else {
    fputs("Usage: render-tarot-numbers.swift <input.png> <output.png> <label>\n", stderr)
    exit(2)
}

let inputPath = CommandLine.arguments[1]
let outputPath = CommandLine.arguments[2]
let label = CommandLine.arguments[3]

guard let source = NSImage(contentsOfFile: inputPath) else {
    fputs("Unable to read image: \(inputPath)\n", stderr)
    exit(1)
}

let size = source.size
guard let bitmap = NSBitmapImageRep(
    bitmapDataPlanes: nil,
    pixelsWide: Int(size.width),
    pixelsHigh: Int(size.height),
    bitsPerSample: 8,
    samplesPerPixel: 4,
    hasAlpha: true,
    isPlanar: false,
    colorSpaceName: .deviceRGB,
    bitmapFormat: [],
    bytesPerRow: 0,
    bitsPerPixel: 0
) else {
    fputs("Unable to create bitmap context\n", stderr)
    exit(1)
}
guard let context = NSGraphicsContext(bitmapImageRep: bitmap) else {
    fputs("Unable to create graphics context\n", stderr)
    exit(1)
}
NSGraphicsContext.saveGraphicsState()
NSGraphicsContext.current = context
context.imageInterpolation = NSImageInterpolation.high
source.draw(in: NSRect(origin: .zero, size: size), from: .zero, operation: .copy, fraction: 1)

// Some source cards already contain a small top rank label. Cover that whole
// area first so the final card never shows duplicate numbering.
let panelRect = NSRect(x: size.width * 0.30, y: size.height - 240, width: size.width * 0.40, height: 156)
let panel = NSBezierPath(roundedRect: panelRect, xRadius: 24, yRadius: 24)
NSColor(calibratedRed: 0.025, green: 0.04, blue: 0.09, alpha: 1).setFill()
panel.fill()
NSColor(calibratedRed: 0.91, green: 0.72, blue: 0.36, alpha: 0.95).setStroke()
panel.lineWidth = 2
panel.stroke()

let font = NSFont(name: "Palatino-Bold", size: label.count > 5 ? 30 : 42)
    ?? NSFont.boldSystemFont(ofSize: label.count > 5 ? 30 : 42)
let attributes: [NSAttributedString.Key: Any] = [
    .font: font,
    .foregroundColor: NSColor(calibratedRed: 0.98, green: 0.83, blue: 0.48, alpha: 1),
    .strokeColor: NSColor(calibratedRed: 0.03, green: 0.04, blue: 0.08, alpha: 1),
    .strokeWidth: -1.2,
    .kern: 2.0
]
let text = NSAttributedString(string: label, attributes: attributes)
let textSize = text.size()
text.draw(at: NSPoint(x: panelRect.midX - textSize.width / 2, y: panelRect.midY - textSize.height / 2 + 1))

guard let png = bitmap.representation(using: NSBitmapImageRep.FileType.png, properties: [:]) else {
    fputs("Unable to encode PNG: \(outputPath)\n", stderr)
    NSGraphicsContext.restoreGraphicsState()
    exit(1)
}
NSGraphicsContext.restoreGraphicsState()

do {
    try png.write(to: URL(fileURLWithPath: outputPath), options: Data.WritingOptions.atomic)
} catch {
    fputs("Unable to write image: \(error)\n", stderr)
    exit(1)
}
