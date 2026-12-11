// Offline test harness for our own authored single-file HTML only.
// Uses macOS' in-process WebKit renderer. Does not emulate browser chrome or
// system downloads and does not require permission changes or Safari automation.
#import <AppKit/AppKit.h>
#import <WebKit/WebKit.h>
static NSString *str(const char *s){return [NSString stringWithUTF8String:s];}
static void settle(double seconds){
 NSDate *until=[NSDate dateWithTimeIntervalSinceNow:seconds];
 while(until.timeIntervalSinceNow>0)[[NSRunLoop currentRunLoop] runUntilDate:[NSDate dateWithTimeIntervalSinceNow:0.02]];
}
static NSString* evalJS(WebView *w,NSString *code){
 NSString *wrapped=[NSString stringWithFormat:@"(function(){try{return JSON.stringify((function(){%@\n})())||'null'}catch(e){return JSON.stringify({evalError:String(e),stack:e.stack})}})()",code];
 return [w stringByEvaluatingJavaScriptFromString:wrapped] ?: @"(unavailable)";
}
int main(int argc,const char **argv){@autoreleasepool{
 if(argc<3){fprintf(stderr,"usage: wkqa HTML OUTPUT.png|- [WIDTH HEIGHT [ACTION_JS|@file [CHECK_JS|@file [settle_seconds]]]]\nUse explicit return in JS snippets for JSON output.\n");return 2;}
 NSString* path=[str(argv[1]) stringByStandardizingPath];NSString* out=str(argv[2]);
 NSError* err=nil;
 NSString *data=[NSString stringWithContentsOfFile:path encoding:NSUTF8StringEncoding error:&err];
 if(!data){NSLog(@"read error %@",err);return 2;}
 [NSApplication sharedApplication];
 int width=argc>3?atoi(argv[3]):1366,height=argc>4?atoi(argv[4]):768;
 WebView *w=[[WebView alloc] initWithFrame:NSMakeRect(0,0,width,height) frameName:nil groupName:nil];
 [[[w mainFrame] frameView] setAllowsScrolling:NO];
 // Inject an error listener before any application JS. Preserve all source styles.
 NSRange place=[data rangeOfString:@"<script" options:NSCaseInsensitiveSearch];
 NSString* watch=@"<script>window.__wkErrors=[];window.addEventListener('error',e=>__wkErrors.push([e.message,e.lineno,e.colno]));window.addEventListener('unhandledrejection',e=>__wkErrors.push(String(e.reason)))</script>";
 if(place.location!=NSNotFound)data=[data stringByReplacingCharactersInRange:NSMakeRange(place.location,0) withString:watch];
 [[w mainFrame] loadHTMLString:data baseURL:nil];settle(0.36);
 for(int arg=5;arg<=6;arg++){
   NSString *s=arg<argc?str(argv[arg]):@"";
   if([s hasPrefix:@"@"])s=[NSString stringWithContentsOfFile:[s substringFromIndex:1] encoding:NSUTF8StringEncoding error:&err];
   if(!s){NSLog(@"JS read error %@",err);return 2;}
   if(s.length)printf("%s\n",evalJS(w,s).UTF8String);
   if(arg==5)settle(argc>7?atof(argv[7]):0.46);
 }
 NSString* stats=evalJS(w,@"return {title:document.title,ready:document.readyState,viewport:[innerWidth,innerHeight],scroll:[document.documentElement.scrollWidth,document.documentElement.scrollHeight],buttons:document.querySelectorAll('button').length,errors:window.__wkErrors,ua:navigator.userAgent}");
 printf("%s\n",stats.UTF8String);
 if(![out isEqualToString:@"-"]){
   NSBitmapImageRep *bitmap=[w bitmapImageRepForCachingDisplayInRect:w.bounds];
   [w cacheDisplayInRect:w.bounds toBitmapImageRep:bitmap];
   if(![[bitmap representationUsingType:NSBitmapImageFileTypePNG properties:@{}] writeToFile:out atomically:YES])return 3;
 }
 [w close];return 0;
}}
