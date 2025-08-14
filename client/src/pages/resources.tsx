import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { 
  BookOpen, 
  ExternalLink, 
  Terminal, 
  Monitor, 
  Palette, 
  Info,
  PlayCircle,
  Settings
} from "lucide-react";

export default function Resources() {
  const testingGuides = [
    {
      title: "HLS Stream Testing",
      description: "Learn how to test HTTP Live Streaming (HLS) content across different players and devices.",
      content: [
        "Use Safari for native HLS support on macOS/iOS",
        "Test with VLC for cross-platform playback",
        "Use FFplay for command-line analysis: ffplay stream.m3u8",
        "Verify adaptive bitrate switching behavior",
        "Check segment loading and buffering performance"
      ],
      tools: ["Safari", "VLC", "FFplay", "HLS.js"]
    },
    {
      title: "DASH Manifest Testing",
      description: "Best practices for testing Dynamic Adaptive Streaming over HTTP (DASH) content.",
      content: [
        "Use dash.js reference player for web testing",
        "Test with ExoPlayer on Android devices",
        "Analyze MPD manifests with online validators",
        "Verify segment timeline accuracy",
        "Test multi-period content and ad insertion"
      ],
      tools: ["dash.js", "ExoPlayer", "Shaka Player", "DASH-IF Validator"]
    },
    {
      title: "HDR Content Validation",
      description: "How to properly test HDR10, HLG, and Dolby Vision content.",
      content: [
        "Use MediaInfo to analyze HDR metadata",
        "Test tone mapping on compatible displays",
        "Verify color gamut and transfer characteristics",
        "Check for proper HDR signaling in streams",
        "Test fallback to SDR on non-HDR displays"
      ],
      tools: ["MediaInfo", "FFprobe", "VLC", "MPC-HC"]
    }
  ];

  const playerTools = [
    {
      name: "FFplay",
      description: "Command-line media player for testing and analysis",
      usage: "ffplay -i stream.m3u8",
      features: ["Cross-platform", "Low-level control", "Protocol analysis"]
    },
    {
      name: "VLC Media Player",
      description: "Versatile media player with extensive codec support",
      usage: "GUI or vlc stream.m3u8",
      features: ["Multi-format support", "Streaming protocols", "Debug info"]
    },
    {
      name: "ExoPlayer Demo",
      description: "Google's Android media player library demo app",
      usage: "Android APK testing",
      features: ["DASH support", "HLS support", "Android-specific"]
    },
    {
      name: "Shaka Player",
      description: "Google's JavaScript player for DASH and HLS",
      usage: "Web-based testing",
      features: ["MSE/EME support", "Adaptive streaming", "DRM support"]
    }
  ];

  const glossaryTerms = [
    {
      term: "CMAF",
      definition: "Common Media Application Format - a standard for packaging media for streaming",
      category: "Format"
    },
    {
      term: "HDR10",
      definition: "High Dynamic Range standard using PQ transfer function and Rec. 2020 color space",
      category: "HDR"
    },
    {
      term: "HLG",
      definition: "Hybrid Log-Gamma - HDR standard designed for broadcast compatibility",
      category: "HDR"
    },
    {
      term: "Dolby Vision",
      definition: "Proprietary HDR format with dynamic metadata for scene-by-scene optimization",
      category: "HDR"
    },
    {
      term: "HEVC",
      definition: "High Efficiency Video Coding (H.265) - advanced video compression standard",
      category: "Codec"
    },
    {
      term: "AV1",
      definition: "Open-source video codec designed for web streaming with better compression than H.264",
      category: "Codec"
    },
    {
      term: "ABR",
      definition: "Adaptive Bitrate streaming - automatically adjusts quality based on network conditions",
      category: "Streaming"
    },
    {
      term: "Manifest",
      definition: "Playlist file (M3U8 for HLS, MPD for DASH) that describes available streams",
      category: "Streaming"
    }
  ];

  const categoryColors: Record<string, string> = {
    "Format": "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300",
    "HDR": "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300",
    "Codec": "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300",
    "Streaming": "bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300"
  };

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Resources</h1>
          <p className="text-muted-foreground">
            Testing guides, player tools, and technical reference materials for video streaming assets.
          </p>
        </div>

        {/* Quick Start Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PlayCircle className="w-5 h-5" />
              Quick Start
            </CardTitle>
            <CardDescription>
              Get started with testing video streaming assets
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-muted/50 rounded-lg p-4">
                <h4 className="font-medium mb-2">For Developers</h4>
                <ol className="text-sm space-y-1 list-decimal list-inside text-muted-foreground">
                  <li>Search for assets by protocol or codec</li>
                  <li>Copy URLs to test in your player</li>
                  <li>Check technical specifications</li>
                  <li>Use testing tools for validation</li>
                </ol>
              </div>
              <div className="bg-muted/50 rounded-lg p-4">
                <h4 className="font-medium mb-2">For QA Engineers</h4>
                <ol className="text-sm space-y-1 list-decimal list-inside text-muted-foreground">
                  <li>Filter by specific features (HDR, 4K, etc.)</li>
                  <li>Test across multiple devices</li>
                  <li>Validate playback behavior</li>
                  <li>Report issues with asset details</li>
                </ol>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Testing Guides */}
        <section id="guides">
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <BookOpen className="w-6 h-6" />
            Testing Guides
          </h2>
          <div className="grid gap-6">
            {testingGuides.map((guide) => (
              <Card key={guide.title}>
                <CardHeader>
                  <CardTitle>{guide.title}</CardTitle>
                  <CardDescription>{guide.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2">
                    {guide.content.map((item, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                        {item.includes('ffplay') || item.includes('vlc') ? (
                          <code className="bg-muted px-1 rounded text-xs">{item}</code>
                        ) : (
                          item
                        )}
                      </li>
                    ))}
                  </ul>
                  <Separator />
                  <div>
                    <h5 className="text-sm font-medium mb-2">Recommended Tools:</h5>
                    <div className="flex flex-wrap gap-2">
                      {guide.tools.map((tool) => (
                        <Badge key={tool} variant="secondary">
                          {tool}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Player Tools */}
        <section id="tools">
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <Settings className="w-6 h-6" />
            Player Tools
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {playerTools.map((tool) => (
              <Card key={tool.name}>
                <CardHeader>
                  <CardTitle className="text-lg">{tool.name}</CardTitle>
                  <CardDescription>{tool.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <h5 className="text-sm font-medium mb-1">Usage:</h5>
                    <code className="text-xs bg-muted px-2 py-1 rounded block">
                      {tool.usage}
                    </code>
                  </div>
                  <div>
                    <h5 className="text-sm font-medium mb-2">Features:</h5>
                    <div className="flex flex-wrap gap-1">
                      {tool.features.map((feature) => (
                        <Badge key={feature} variant="outline" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Glossary */}
        <section id="glossary">
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <Info className="w-6 h-6" />
            Glossary
          </h2>
          <div className="grid gap-3">
            {glossaryTerms.map((item) => (
              <Card key={item.term} className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium">{item.term}</h4>
                      <Badge className={`text-xs ${categoryColors[item.category]}`}>
                        {item.category}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{item.definition}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Additional Resources */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ExternalLink className="w-5 h-5" />
              External Resources
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <Button variant="outline" className="justify-start h-auto p-4" asChild>
                <a href="https://developer.apple.com/streaming/" target="_blank" rel="noopener noreferrer">
                  <div className="text-left">
                    <div className="font-medium">Apple HLS Authoring</div>
                    <div className="text-xs text-muted-foreground">Official HLS documentation</div>
                  </div>
                </a>
              </Button>
              <Button variant="outline" className="justify-start h-auto p-4" asChild>
                <a href="https://dashif.org/" target="_blank" rel="noopener noreferrer">
                  <div className="text-left">
                    <div className="font-medium">DASH Industry Forum</div>
                    <div className="text-xs text-muted-foreground">DASH specifications and tools</div>
                  </div>
                </a>
              </Button>
              <Button variant="outline" className="justify-start h-auto p-4" asChild>
                <a href="https://ffmpeg.org/documentation.html" target="_blank" rel="noopener noreferrer">
                  <div className="text-left">
                    <div className="font-medium">FFmpeg Documentation</div>
                    <div className="text-xs text-muted-foreground">Command-line tools reference</div>
                  </div>
                </a>
              </Button>
              <Button variant="outline" className="justify-start h-auto p-4" asChild>
                <a href="https://caniuse.com/?search=video" target="_blank" rel="noopener noreferrer">
                  <div className="text-left">
                    <div className="font-medium">Can I Use - Video</div>
                    <div className="text-xs text-muted-foreground">Browser support tables</div>
                  </div>
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
