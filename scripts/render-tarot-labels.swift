import AppKit
import Foundation

guard CommandLine.arguments.count == 5 else {
    fputs("Usage: render-tarot-labels.swift <input.png> <output.png> <top-label> <bottom-label>\n", stderr)
    exit(2)
}

let inputPath = CommandLine.arguments[1]
let outputPath = CommandLine.arguments[2]
let topLabel = CommandLine.arguments[3]
let bottomLabel = CommandLine.arguments[4]

guard let source = NSImage(contentsOfFile: inputPath) else {
    fputs("Unable to read image: \(inputPath)\n", stderr)
    exit(1)
}

let size = source.size
let canvas = NSImage(size: size)
canvas.lockFocus()
defer { canvas.unlockFocus() }

NSGraphicsContext.current?.imageInterpolation = .high
source.draw(in: NSRect(origin: .zero, size: size),
            from: .zero,
            operation: .copy,
            fraction: 1)

let gold = NSColor(calibratedRed: 0.91, green: 0.72, blue: 0.36, alpha: 1)
let shadow = NSColor(calibratedRed: 0.05, green: 0.07, blue: 0.13, alpha: 0.96)

func drawCentered(_ label: String, y: CGFloat, fontSize: CGFloat, letterSpacing: CGFloat) {
    let font = NSFont(name: "Palatino-Bold", size: fontSize)
        ?? NSFont(name: "Palatino", size: fontSize)
        ?? NSFont.boldSystemFont(ofSize: fontSize)

    let attributes: [NSAttributedString.Key: Any] = [
        .font: font,
        .foregroundColor: gold,
        .strokeColor: shadow,
        .strokeWidth: -1.6,
        .kern: letterSpacing
    ]
    let attributed = NSAttributedString(string: label, attributes: attributes)
    let labelSize = attributed.size()
    let x = (size.width - labelSize.width) / 2
    attributed.draw(at: NSPoint(x: x, y: y))
}

// The generated artwork reserves a top and bottom ornamental panel.
drawCentered(topLabel, y: size.height - 111, fontSize: 48, letterSpacing: 2.5)
drawCentered(bottomLabel, y: 61, fontSize: 37, letterSpacing: 1.1)

guard let tiff = canvas.tiffRepresentation,
      let bitmap = NSBitmapImageRep(data: tiff),
      let png = bitmap.representation(using: .png, properties: [:]) else {
    fputs("Unable to encode PNG: \(outputPath)\n", stderr)
    exit(1)
}

do {
    try png.write(to: URL(fileURLWithPath: outputPath), options: .atomic)
} catch {
    fputs("Unable to write image: \(error)\n", stderr)
    exit(1)
}
