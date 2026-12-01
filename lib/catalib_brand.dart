import 'package:flutter/material.dart';

/// Scalable CataLib AI identity derived from the selected open-book,
/// gold-pages and teal AI logo concept. No third-party font or image is needed.
class CataLibBrand extends StatelessWidget {
  final bool light;
  final bool compact;
  final bool showTagline;
  final bool arabic;
  final double iconSize;
  final double? wordSize;

  const CataLibBrand({
    super.key,
    this.light = true,
    this.compact = false,
    this.showTagline = false,
    this.arabic = false,
    this.iconSize = 50,
    this.wordSize,
  });

  @override
  Widget build(BuildContext context) {
    final textColor = light ? Colors.white : const Color(0xFF0B2541);
    final size = wordSize ?? (compact ? 18.0 : 27.0);
    return Row(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.center,
      children: [
        Semantics(
          label: 'CataLib AI open book brand mark',
          image: true,
          child: SizedBox(
            width: iconSize,
            height: iconSize,
            child: CustomPaint(
              painter: const _CataLibBookPainter(),
            ),
          ),
        ),
        SizedBox(width: compact ? 8 : 13),
        Flexible(
          fit: FlexFit.loose,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              ExcludeSemantics(
                child: Text.rich(
                  TextSpan(children: [
                    TextSpan(text: 'CataLib ',
                        style: TextStyle(color: textColor)),
                    const TextSpan(text: 'AI',
                        style: TextStyle(color: Color(0xFFF2C66E))),
                  ]),
                  maxLines: 1,
                  overflow: TextOverflow.ellipsis,
                  textDirection: TextDirection.ltr,
                  style: TextStyle(
                    fontWeight: FontWeight.w900,
                    fontSize: size,
                    height: 1.07,
                    letterSpacing: -.65,
                  ),
                ),
              ),
              if (showTagline) ...[
                const SizedBox(height: 5),
                Text(
                  arabic ? 'منصة الفهرسة والبيانات الوصفية الذكية'
                      : 'AI Cataloguing & Metadata Platform',
                  style: TextStyle(
                    fontSize: compact ? 10 : 12,
                    color: light
                        ? const Color(0xFFD0E3F2)
                        : const Color(0xFF52677E),
                  ),
                  maxLines: 2,
                  overflow: TextOverflow.ellipsis,
                ),
              ],
            ],
          ),
        ),
      ],
    );
  }
}

class _CataLibBookPainter extends CustomPainter {
  const _CataLibBookPainter();

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.scale(size.width / 128, size.height / 108);
    final gold = Paint()
      ..shader = const LinearGradient(
        colors: [Color(0xFFFCE8A7), Color(0xFFE3AC46)],
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
      ).createShader(const Rect.fromLTWH(0, 20, 128, 83));
    final cyan = Paint()
      ..color = const Color(0xFF20C9CF)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4.3
      ..strokeCap = StrokeCap.round;
    final dark = Paint()..color = const Color(0xFF0C2D4B);
    final goldLine = Paint()
      ..color = const Color(0xFFF5D587)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2
      ..strokeCap = StrokeCap.round;

    // The teal orbit is a recognizable motif in the approved logo concept.
    final orbit = Path()
      ..moveTo(24, 79)
      ..cubicTo(-5, 60, 20, 8, 95, 13);
    canvas.drawPath(orbit, cyan);

    // Open left and right book pages meet at a single spine.
    final leftPage = Path()
      ..moveTo(13, 37)
      ..quadraticBezierTo(37, 29, 60, 55)
      ..lineTo(64, 95)
      ..quadraticBezierTo(41, 77, 13, 79)
      ..close();
    final rightPage = Path()
      ..moveTo(115, 37)
      ..quadraticBezierTo(91, 29, 68, 55)
      ..lineTo(64, 95)
      ..quadraticBezierTo(87, 77, 115, 79)
      ..close();
    canvas.drawPath(leftPage, gold);
    canvas.drawPath(rightPage, gold);
    canvas.drawPath(
      Path()
        ..moveTo(24, 69)
        ..quadraticBezierTo(43, 68, 58, 82),
      goldLine,
    );
    canvas.drawPath(
      Path()
        ..moveTo(104, 69)
        ..quadraticBezierTo(85, 68, 70, 82),
      goldLine,
    );

    final spine = Path()
      ..moveTo(64, 95)
      ..quadraticBezierTo(43, 88, 24, 90)
      ..moveTo(64, 95)
      ..quadraticBezierTo(85, 88, 104, 90);
    canvas.drawPath(spine, goldLine);

    // AI processor at the centre of the book.
    final chipFill = Paint()..color = const Color(0xFF0B304E);
    final chipOutline = Paint()
      ..color = const Color(0xFF4EDCEB)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3;
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        const Rect.fromLTWH(48, 7, 32, 32),
        const Radius.circular(7),
      ),
      chipFill,
    );
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        const Rect.fromLTWH(48, 7, 32, 32),
        const Radius.circular(7),
      ),
      chipOutline,
    );
    final letters = TextPainter(
      text: const TextSpan(
        text: 'AI',
        style: TextStyle(
          fontSize: 18,
          fontWeight: FontWeight.w900,
          letterSpacing: -.5,
          color: Colors.white,
        ),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    letters.paint(canvas, Offset(64 - letters.width / 2, 23 - letters.height / 2));

    // Metadata pixels in the upper right.
    final pixel = Paint()..color = const Color(0xFF33C1E6);
    canvas.drawRect(const Rect.fromLTWH(89, 17, 7, 7), pixel);
    canvas.drawRect(const Rect.fromLTWH(102, 11, 6, 6), pixel);
    canvas.drawRect(const Rect.fromLTWH(101, 27, 5, 5), pixel);
    canvas.drawRect(const Rect.fromLTWH(114, 22, 5, 5), pixel);
    canvas.drawCircle(const Offset(64, 94), 1.5, dark);
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant CustomPainter oldDelegate) => false;
}
