#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>
#import <UniformTypeIdentifiers/UniformTypeIdentifiers.h>

@interface StudioAppDelegate : NSObject <NSApplicationDelegate, WKScriptMessageHandler, WKUIDelegate, WKNavigationDelegate>
@property (strong, nonatomic) NSWindow *window;
@property (strong, nonatomic) WKWebView *webView;
@property (assign, nonatomic) BOOL selfTestMode;
@end

@implementation StudioAppDelegate

- (void)applicationDidFinishLaunching:(NSNotification *)notification {
    [NSApp setAppearance:[NSAppearance appearanceNamed:NSAppearanceNameDarkAqua]];
    [self setupMainMenu];

    NSRect screenFrame = [[NSScreen mainScreen] visibleFrame];
    CGFloat winW = MIN(1420.0, screenFrame.size.width * 0.92);
    CGFloat winH = MIN(900.0, screenFrame.size.height * 0.92);
    NSRect winRect = NSMakeRect(
        screenFrame.origin.x + (screenFrame.size.width - winW) / 2.0,
        screenFrame.origin.y + (screenFrame.size.height - winH) / 2.0,
        winW,
        winH
    );

    NSWindowStyleMask mask = NSWindowStyleMaskTitled |
                             NSWindowStyleMaskClosable |
                             NSWindowStyleMaskMiniaturizable |
                             NSWindowStyleMaskResizable;

    self.window = [[NSWindow alloc] initWithContentRect:winRect
                                              styleMask:mask
                                                backing:NSBackingStoreBuffered
                                                  defer:NO];
    [self.window setTitle:@"道藏符箓 · 正统道家古法黄符绘制坊"];
    [self.window setMinSize:NSMakeSize(900, 620)];
    [self.window setBackgroundColor:[NSColor colorWithCalibratedRed:0.075 green:0.059 blue:0.047 alpha:1.0]];
    [self.window setCollectionBehavior:NSWindowCollectionBehaviorFullScreenPrimary];
    [self.window setFrameAutosaveName:@"DaoZangFuLuMainWindow"];

    WKWebViewConfiguration *config = [[WKWebViewConfiguration alloc] init];
    [config.preferences setValue:@YES forKey:@"allowFileAccessFromFileURLs"];
    [config setValue:@YES forKey:@"allowUniversalAccessFromFileURLs"];
    [config.userContentController addScriptMessageHandler:self name:@"saveImage"];

    self.webView = [[WKWebView alloc] initWithFrame:[[self.window contentView] bounds] configuration:config];
    [self.webView setAutoresizingMask:NSViewWidthSizable | NSViewHeightSizable];
    [self.webView setUIDelegate:self];
    [self.webView setNavigationDelegate:self];
    [self.webView setValue:@NO forKey:@"drawsBackground"];
    [[self.window contentView] addSubview:self.webView];

    NSString *resPath = [[NSBundle mainBundle] resourcePath];
    NSString *webDirPath = [resPath stringByAppendingPathComponent:@"web"];
    NSString *indexPath = [webDirPath stringByAppendingPathComponent:@"index.html"];
    NSURL *indexURL = [NSURL fileURLWithPath:indexPath];
    NSURL *webDirURL = [NSURL fileURLWithPath:webDirPath isDirectory:YES];

    [self.webView loadFileURL:indexURL allowingReadAccessToURL:webDirURL];

    if (!self.selfTestMode) {
        [self.window makeKeyAndOrderFront:nil];
        [NSApp activateIgnoringOtherApps:YES];
    }
}

- (BOOL)applicationShouldTerminateAfterLastWindowClosed:(NSApplication *)sender {
    return YES;
}

// ---------------------------------------------------------------------------
// 自检模式 (--self-test)：验证 ES Modules、16道符谱与画布在 WKWebView 内无错加载
// ---------------------------------------------------------------------------
- (void)webView:(WKWebView *)webView didFinishNavigation:(WKNavigation *)navigation {
    if (!self.selfTestMode) return;

    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(1.5 * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
        NSString *js = @"(() => {"
                        "  const presets = document.querySelectorAll('#presetGrid .preset-btn').length;"
                        "  const cvs = document.getElementById('talismanCanvas');"
                        "  const hasNative = !!window.__nativeStudioActions;"
                        "  return JSON.stringify({ presets, w: cvs ? cvs.width : 0, h: cvs ? cvs.height : 0, hasNative });"
                        "})()";
        [self.webView evaluateJavaScript:js completionHandler:^(id result, NSError *error) {
            if (error) {
                fprintf(stderr, "SELF_TEST_ERROR: %s\n", [[error localizedDescription] UTF8String]);
                exit(1);
            }
            printf("SELF_TEST_OK: %s\n", [[result description] UTF8String]);
            exit(0);
        }];
    });
}

// ---------------------------------------------------------------------------
// JS -> macOS 原生保存对话框桥接 (请符下载 / 装裱立轴导出)
// ---------------------------------------------------------------------------
- (void)userContentController:(WKUserContentController *)userContentController
      didReceiveScriptMessage:(WKScriptMessage *)message {
    if (![message.name isEqualToString:@"saveImage"]) return;
    if (![message.body isKindOfClass:[NSDictionary class]]) return;

    NSDictionary *payload = (NSDictionary *)message.body;
    NSString *filename = payload[@"filename"] ?: @"正统道家黄符.png";
    NSString *dataUrl = payload[@"dataUrl"] ?: @"";

    NSRange commaRange = [dataUrl rangeOfString:@","];
    if (commaRange.location == NSNotFound) return;
    NSString *base64Part = [dataUrl substringFromIndex:commaRange.location + 1];
    NSData *pngData = [[NSData alloc] initWithBase64EncodedString:base64Part options:NSDataBase64DecodingIgnoreUnknownCharacters];
    if (!pngData || pngData.length == 0) return;

    NSSavePanel *savePanel = [NSSavePanel savePanel];
    [savePanel setTitle:@"请符保存"];
    [savePanel setNameFieldStringValue:filename];
    [savePanel setCanCreateDirectories:YES];
    if (@available(macOS 11.0, *)) {
        [savePanel setAllowedContentTypes:@[UTTypePNG]];
    }

    [savePanel beginSheetModalForWindow:self.window completionHandler:^(NSModalResponse result) {
        if (result == NSModalResponseOK && savePanel.URL) {
            NSError *writeErr = nil;
            BOOL ok = [pngData writeToURL:savePanel.URL options:NSDataWritingAtomic error:&writeErr];
            if (ok) {
                NSString *savedPath = [savePanel.URL path];
                NSString *escaped = [[savedPath stringByReplacingOccurrencesOfString:@"\\" withString:@"\\\\"]
                                     stringByReplacingOccurrencesOfString:@"'" withString:@"\\'"];
                NSString *cb = [NSString stringWithFormat:@"window.__nativeStudioActions && window.__nativeStudioActions.notifySaved('%@');", escaped];
                [self.webView evaluateJavaScript:cb completionHandler:nil];
            }
        }
    }];
}

// ---------------------------------------------------------------------------
// 支持网页内 <input type="file"> 载入额外本地 .ttf/.otf/.woff2 字体
// ---------------------------------------------------------------------------
- (void)webView:(WKWebView *)webView
runOpenPanelWithParameters:(WKOpenPanelParameters *)parameters
initiatedByFrame:(WKFrameInfo *)frame
completionHandler:(void (^)(NSArray<NSURL *> * _Nullable))completionHandler {
    NSOpenPanel *openPanel = [NSOpenPanel openPanel];
    [openPanel setCanChooseFiles:YES];
    [openPanel setCanChooseDirectories:NO];
    [openPanel setAllowsMultipleSelection:parameters.allowsMultipleSelection];
    [openPanel setTitle:@"选择本地书法或符篆字体文件"];

    [openPanel beginSheetModalForWindow:self.window completionHandler:^(NSModalResponse result) {
        if (result == NSModalResponseOK) {
            completionHandler(openPanel.URLs);
        } else {
            completionHandler(nil);
        }
    }];
}

// ---------------------------------------------------------------------------
// 原生菜单栏行为与快捷键
// ---------------------------------------------------------------------------
- (void)menuExportClean:(id)sender {
    [self.webView evaluateJavaScript:@"window.__nativeStudioActions && window.__nativeStudioActions.exportClean();" completionHandler:nil];
}

- (void)menuExportScroll:(id)sender {
    [self.webView evaluateJavaScript:@"window.__nativeStudioActions && window.__nativeStudioActions.exportScroll();" completionHandler:nil];
}

- (void)menuAnimateDraw:(id)sender {
    [self.webView evaluateJavaScript:@"window.__nativeStudioActions && window.__nativeStudioActions.animateDraw();" completionHandler:nil];
}

- (void)menuReseedQi:(id)sender {
    [self.webView evaluateJavaScript:@"window.__nativeStudioActions && window.__nativeStudioActions.reseedQi();" completionHandler:nil];
}

- (void)setupMainMenu {
    NSMenu *menubar = [[NSMenu alloc] init];
    [NSApp setMainMenu:menubar];

    // 1. 应用主菜单
    NSMenuItem *appMenuItem = [[NSMenuItem alloc] init];
    [menubar addItem:appMenuItem];
    NSMenu *appMenu = [[NSMenu alloc] initWithTitle:@"道藏符箓"];
    [appMenu addItemWithTitle:@"关于道藏符箓" action:@selector(orderFrontStandardAboutPanel:) keyEquivalent:@""];
    [appMenu addItem:[NSMenuItem separatorItem]];
    [appMenu addItemWithTitle:@"隐藏道藏符箓" action:@selector(hide:) keyEquivalent:@"h"];
    NSMenuItem *hideOthers = [appMenu addItemWithTitle:@"隐藏其他" action:@selector(hideOtherApplications:) keyEquivalent:@"h"];
    [hideOthers setKeyEquivalentModifierMask:(NSEventModifierFlagCommand | NSEventModifierFlagOption)];
    [appMenu addItemWithTitle:@"全部显示" action:@selector(unhideAllApplications:) keyEquivalent:@""];
    [appMenu addItem:[NSMenuItem separatorItem]];
    [appMenu addItemWithTitle:@"退出道藏符箓" action:@selector(terminate:) keyEquivalent:@"q"];
    [appMenuItem setSubmenu:appMenu];

    // 2. 灵符菜单
    NSMenuItem *fileMenuItem = [[NSMenuItem alloc] init];
    [menubar addItem:fileMenuItem];
    NSMenu *fileMenu = [[NSMenu alloc] initWithTitle:@"灵符"];
    [fileMenu addItemWithTitle:@"请符保存（高清净符 PNG）…" action:@selector(menuExportClean:) keyEquivalent:@"s"];
    NSMenuItem *scrollItem = [fileMenu addItemWithTitle:@"导出装裱立轴海报…" action:@selector(menuExportScroll:) keyEquivalent:@"S"];
    [scrollItem setKeyEquivalentModifierMask:(NSEventModifierFlagCommand | NSEventModifierFlagShift)];
    [fileMenu addItem:[NSMenuItem separatorItem]];
    [fileMenu addItemWithTitle:@"运笔演法（逐笔书丹）" action:@selector(menuAnimateDraw:) keyEquivalent:@"d"];
    [fileMenu addItemWithTitle:@"重新演化笔韵" action:@selector(menuReseedQi:) keyEquivalent:@"e"];
    [fileMenuItem setSubmenu:fileMenu];

    // 3. 编辑菜单（确保输入框支持 Cmd+C/V/X/A/Z）
    NSMenuItem *editMenuItem = [[NSMenuItem alloc] init];
    [menubar addItem:editMenuItem];
    NSMenu *editMenu = [[NSMenu alloc] initWithTitle:@"编辑"];
    [editMenu addItemWithTitle:@"撤销" action:NSSelectorFromString(@"undo:") keyEquivalent:@"z"];
    [editMenu addItemWithTitle:@"重做" action:NSSelectorFromString(@"redo:") keyEquivalent:@"Z"];
    [editMenu addItem:[NSMenuItem separatorItem]];
    [editMenu addItemWithTitle:@"剪切" action:@selector(cut:) keyEquivalent:@"x"];
    [editMenu addItemWithTitle:@"拷贝" action:@selector(copy:) keyEquivalent:@"c"];
    [editMenu addItemWithTitle:@"粘贴" action:@selector(paste:) keyEquivalent:@"v"];
    [editMenu addItemWithTitle:@"全选" action:@selector(selectAll:) keyEquivalent:@"a"];
    [editMenuItem setSubmenu:editMenu];

    // 4. 窗口菜单
    NSMenuItem *winMenuItem = [[NSMenuItem alloc] init];
    [menubar addItem:winMenuItem];
    NSMenu *winMenu = [[NSMenu alloc] initWithTitle:@"窗口"];
    [winMenu addItemWithTitle:@"最小化" action:@selector(performMiniaturize:) keyEquivalent:@"m"];
    [winMenu addItemWithTitle:@"缩放" action:@selector(performZoom:) keyEquivalent:@""];
    [winMenu addItemWithTitle:@"进入全屏幕" action:@selector(toggleFullScreen:) keyEquivalent:@"f"];
    [winMenu addItem:[NSMenuItem separatorItem]];
    [winMenu addItemWithTitle:@"关闭窗口" action:@selector(performClose:) keyEquivalent:@"w"];
    [winMenuItem setSubmenu:winMenu];
    [NSApp setWindowsMenu:winMenu];
}

@end

int main(int argc, const char * argv[]) {
    @autoreleasepool {
        BOOL selfTest = NO;
        for (int i = 1; i < argc; i++) {
            if (strcmp(argv[i], "--self-test") == 0) {
                selfTest = YES;
            }
        }
        NSApplication *app = [NSApplication sharedApplication];
        [app setActivationPolicy:selfTest ? NSApplicationActivationPolicyAccessory : NSApplicationActivationPolicyRegular];
        StudioAppDelegate *delegate = [[StudioAppDelegate alloc] init];
        delegate.selfTestMode = selfTest;
        [app setDelegate:delegate];
        [app run];
    }
    return 0;
}
