#import <Cocoa/Cocoa.h>
#import <CoreText/CoreText.h>

int main(int argc, const char * argv[]) {
    @autoreleasepool {
        int size = 1024;
        NSBitmapImageRep *rep = [[NSBitmapImageRep alloc]
            initWithBitmapDataPlanes:NULL
                          pixelsWide:size
                          pixelsHigh:size
                       bitsPerSample:8
                     samplesPerPixel:4
                            hasAlpha:YES
                            isPlanar:NO
                      colorSpaceName:NSDeviceRGBColorSpace
                         bytesPerRow:0
                        bitsPerPixel:0];

        [NSGraphicsContext saveGraphicsState];
        NSGraphicsContext *gctx = [NSGraphicsContext graphicsContextWithBitmapImageRep:rep];
        [NSGraphicsContext setCurrentContext:gctx];
        CGContextRef ctx = [gctx CGContext];

        CGContextClearRect(ctx, CGRectMake(0, 0, size, size));

        NSRect iconRect = NSMakeRect(100, 100, 824, 824);
        NSBezierPath *iconPath = [NSBezierPath bezierPathWithRoundedRect:iconRect xRadius:185 yRadius:185];

        // 外阴影
        CGContextSaveGState(ctx);
        CGColorRef shadowCol = CGColorCreateGenericGray(0.0, 0.58);
        CGContextSetShadowWithColor(ctx, CGSizeMake(0, -18), 36, shadowCol);
        CGColorRelease(shadowCol);
        [[NSColor colorWithCalibratedRed:0.11 green:0.08 blue:0.06 alpha:1.0] setFill];
        [iconPath fill];
        CGContextRestoreGState(ctx);

        [iconPath addClip];

        // 1. 玄檀乌金径向底
        CGColorSpaceRef cs = CGColorSpaceCreateDeviceRGB();
        CGFloat bgComps[] = {
            0.23, 0.15, 0.10, 1.0,
            0.08, 0.05, 0.04, 1.0
        };
        CGGradientRef bgGrad = CGGradientCreateWithColorComponents(cs, bgComps, NULL, 2);
        CGContextDrawRadialGradient(ctx, bgGrad, CGPointMake(512, 560), 40, CGPointMake(512, 512), 560, kCGGradientDrawsAfterEndLocation);
        CGGradientRelease(bgGrad);

        // 2. 泥金内框线
        NSBezierPath *goldBorder = [NSBezierPath bezierPathWithRoundedRect:NSInsetRect(iconRect, 28, 28) xRadius:158 yRadius:158];
        [goldBorder setLineWidth:4.5];
        [[NSColor colorWithCalibratedRed:0.88 green:0.72 blue:0.42 alpha:0.44] setStroke];
        [goldBorder stroke];

        // 3. 中央鲜亮正黄符纸牌
        NSRect paperRect = NSMakeRect(306, 174, 412, 676);
        NSBezierPath *paperPath = [NSBezierPath bezierPathWithRoundedRect:paperRect xRadius:14 yRadius:14];
        CGContextSaveGState(ctx);
        CGColorRef pShadow = CGColorCreateGenericGray(0.0, 0.75);
        CGContextSetShadowWithColor(ctx, CGSizeMake(0, -14), 28, pShadow);
        CGColorRelease(pShadow);
        [[NSColor colorWithCalibratedRed:0.99 green:0.85 blue:0.16 alpha:1.0] setFill];
        [paperPath fill];
        CGContextRestoreGState(ctx);

        CGContextSaveGState(ctx);
        [paperPath addClip];

        CGFloat pComps[] = {
            1.00, 0.91, 0.24, 1.0,
            0.96, 0.77, 0.09, 1.0
        };
        CGGradientRef pGrad = CGGradientCreateWithColorComponents(cs, pComps, NULL, 2);
        CGContextDrawLinearGradient(ctx, pGrad, CGPointMake(512, 850), CGPointMake(512, 174), 0);
        CGGradientRelease(pGrad);
        CGColorSpaceRelease(cs);

        // 朱丝双栏边框
        [[NSColor colorWithCalibratedRed:0.78 green:0.12 blue:0.07 alpha:0.88] setStroke];
        NSBezierPath *outerFrame = [NSBezierPath bezierPathWithRect:NSInsetRect(paperRect, 22, 22)];
        [outerFrame setLineWidth:7.0];
        [outerFrame stroke];
        NSBezierPath *innerFrame = [NSBezierPath bezierPathWithRect:NSInsetRect(paperRect, 34, 34)];
        [innerFrame setLineWidth:2.5];
        [innerFrame stroke];

        // 4. 三清三勾符头 + 天桥弧
        NSColor *deepRed = [NSColor colorWithCalibratedRed:0.74 green:0.09 blue:0.06 alpha:0.96];
        [deepRed setStroke];
        double offsets[3] = {-88.0, 0.0, 88.0};
        for (int i = 0; i < 3; i++) {
            double dx = offsets[i];
            double lift = (i == 1) ? 12.0 : 0.0;
            NSBezierPath *hook = [NSBezierPath bezierPath];
            [hook setLineCapStyle:NSLineCapStyleRound];
            [hook setLineJoinStyle:NSLineJoinStyleRound];
            [hook setLineWidth:18.0];
            [hook moveToPoint:NSMakePoint(512 + dx - 22, 762 + lift)];
            [hook lineToPoint:NSMakePoint(512 + dx - 2, 724 + lift)];
            [hook lineToPoint:NSMakePoint(512 + dx + 34, 776 + lift)];
            [hook stroke];
        }

        NSBezierPath *bridge = [NSBezierPath bezierPath];
        [bridge setLineCapStyle:NSLineCapStyleRound];
        [bridge setLineWidth:15.0];
        [bridge moveToPoint:NSMakePoint(388, 684)];
        [bridge curveToPoint:NSMakePoint(636, 684)
               controlPoint1:NSMakePoint(450, 708)
               controlPoint2:NSMakePoint(574, 708)];
        [bridge stroke];

        // 5. 朱砂宝印框 + 莫大毛笔「勅」字居心
        NSRect sealRect = NSMakeRect(384, 366, 256, 256);
        [[NSColor colorWithCalibratedRed:0.82 green:0.15 blue:0.09 alpha:0.90] setStroke];
        NSBezierPath *sealOuter = [NSBezierPath bezierPathWithRect:sealRect];
        [sealOuter setLineWidth:14.0];
        [sealOuter stroke];
        NSBezierPath *sealInner = [NSBezierPath bezierPathWithRect:NSInsetRect(sealRect, 18, 18)];
        [sealInner setLineWidth:4.0];
        [sealInner stroke];

        NSURL *fontURL = [NSURL fileURLWithPath:@"/Users/Chloe/.gemini/antigravity/scratch/daoist-talisman-studio/fonts/Bakudai-Bold.ttf"];
        CTFontManagerRegisterFontsForURL((__bridge CFURLRef)fontURL, kCTFontManagerScopeProcess, NULL);
        NSFont *brushFont = [NSFont fontWithName:@"Bakudai-Bold" size:182];
        if (!brushFont) brushFont = [NSFont boldSystemFontOfSize:174];

        NSMutableParagraphStyle *para = [[NSMutableParagraphStyle alloc] init];
        [para setAlignment:NSTextAlignmentCenter];
        NSDictionary *attrs = @{
            NSFontAttributeName: brushFont,
            NSForegroundColorAttributeName: [NSColor colorWithCalibratedRed:0.65 green:0.06 blue:0.04 alpha:0.98],
            NSParagraphStyleAttributeName: para
        };
        NSString *glyph = @"勅";
        NSSize strSize = [glyph sizeWithAttributes:attrs];
        NSRect drawRect = NSMakeRect(512 - strSize.width / 2.0, 494 - strSize.height / 2.0 - 6, strSize.width, strSize.height);
        [glyph drawInRect:drawRect withAttributes:attrs];

        // 6. 底部云旋悬针符脚
        [deepRed setStroke];
        NSBezierPath *spiral = [NSBezierPath bezierPath];
        [spiral setLineWidth:13.0];
        [spiral setLineCapStyle:NSLineCapStyleRound];
        for (int i = 0; i <= 40; i++) {
            double t = (double)i / 40.0;
            double ang = t * M_PI * 6.0;
            double rx = (1.0 - t * 0.65) * 66.0;
            double px = 512.0 + sin(ang) * rx;
            double py = 334.0 - t * 78.0;
            if (i == 0) [spiral moveToPoint:NSMakePoint(px, py)];
            else [spiral lineToPoint:NSMakePoint(px, py)];
        }
        [spiral stroke];

        NSBezierPath *needle = [NSBezierPath bezierPath];
        [needle setLineWidth:17.0];
        [needle setLineCapStyle:NSLineCapStyleRound];
        [needle moveToPoint:NSMakePoint(512, 344)];
        [needle lineToPoint:NSMakePoint(512, 222)];
        [needle stroke];

        CGContextRestoreGState(ctx);
        [NSGraphicsContext restoreGraphicsState];

        NSString *outPath = (argc > 1) ? [NSString stringWithUTF8String:argv[1]] : @"icon_1024.png";
        NSData *png = [rep representationUsingType:NSBitmapImageFileTypePNG properties:@{}];
        [png writeToFile:outPath atomically:YES];
    }
    return 0;
}
