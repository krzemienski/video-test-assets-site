import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { parseAdvancedQuery, buildSearchExamples, type ParsedQuery } from "@/lib/advanced-search";
import { SearchIcon, HelpCircleIcon, XIcon } from "lucide-react";

interface AdvancedSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onParsedQueryChange?: (parsed: ParsedQuery) => void;
  placeholder?: string;
}

export function AdvancedSearchInput({
  value,
  onChange,
  onParsedQueryChange,
  placeholder = "Search assets..."
}: AdvancedSearchInputProps) {
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [parsedQuery, setParsedQuery] = useState<ParsedQuery | null>(null);

  const examples = buildSearchExamples();

  useEffect(() => {
    if (value.trim()) {
      const parsed = parseAdvancedQuery(value);
      setParsedQuery(parsed);
      onParsedQueryChange?.(parsed);
    } else {
      setParsedQuery(null);
      onParsedQueryChange?.(null as any);
    }
  }, [value, onParsedQueryChange]);

  const handleExampleClick = (example: string) => {
    onChange(example);
    setIsHelpOpen(false);
  };

  const hasAdvancedFeatures = parsedQuery && (
    parsedQuery.exactPhrases.length > 0 ||
    parsedQuery.excludedTerms.length > 0 ||
    Object.keys(parsedQuery.fieldFilters).length > 0 ||
    parsedQuery.operators.length > 0
  );

  return (
    <div className="space-y-2">
      <div className="relative">
        <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="pl-10 pr-10"
        />
        <Popover open={isHelpOpen} onOpenChange={setIsHelpOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
            >
              <HelpCircleIcon className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-96" align="end">
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-sm mb-2">Advanced Search Operators</h4>
                <div className="text-xs text-muted-foreground space-y-1">
                  <div><code className="bg-muted px-1 rounded">field:value</code> - Search specific fields</div>
                  <div><code className="bg-muted px-1 rounded">"exact phrase"</code> - Exact phrase match</div>
                  <div><code className="bg-muted px-1 rounded">-term</code> - Exclude terms</div>
                  <div><code className="bg-muted px-1 rounded">term1 AND term2</code> - Both terms required</div>
                  <div><code className="bg-muted px-1 rounded">term1 OR term2</code> - Either term</div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-sm mb-2">Available Fields</h4>
                <div className="text-xs text-muted-foreground">
                  protocol, codec, resolution, hdr, host, container
                </div>
              </div>

              <div>
                <h4 className="font-medium text-sm mb-2">Examples</h4>
                <Command>
                  <CommandList>
                    <CommandGroup>
                      {examples.map((example, index) => (
                        <CommandItem
                          key={index}
                          onSelect={() => handleExampleClick(example.query)}
                          className="cursor-pointer"
                        >
                          <div className="space-y-1">
                            <div className="font-mono text-xs">{example.query}</div>
                            <div className="text-xs text-muted-foreground">{example.description}</div>
                          </div>
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Advanced Query Visualization */}
      {hasAdvancedFeatures && (
        <div className="flex flex-wrap gap-1">
          {parsedQuery.exactPhrases.map((phrase, i) => (
            <Badge key={`phrase-${i}`} variant="secondary" className="text-xs">
              Exact: "{phrase}"
            </Badge>
          ))}
          {parsedQuery.excludedTerms.map((term, i) => (
            <Badge key={`excluded-${i}`} variant="destructive" className="text-xs">
              Exclude: {term}
            </Badge>
          ))}
          {Object.entries(parsedQuery.fieldFilters).map(([field, values]) =>
            values.map((value, i) => (
              <Badge key={`field-${field}-${i}`} variant="outline" className="text-xs">
                {field}: {value}
              </Badge>
            ))
          )}
          {parsedQuery.operators.map((op, i) => (
            <Badge key={`op-${i}`} className="text-xs bg-blue-100 text-blue-800">
              {op}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}