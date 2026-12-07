import { Search, Plus, FileText, Download, Eye, Trash2, FolderOpen, File, Image, FileSpreadsheet } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DepthCard, DepthCardContent, DepthCardHeader, DepthCardTitle } from "@/components/ui/depth-card";

const documents = [
  {
    id: 1,
    name: "Purchase Agreement - Beverly Hills Villa",
    type: "PDF",
    size: "2.4 MB",
    modified: "2 hours ago",
    property: "Beverly Hills Villa",
    icon: FileText,
  },
  {
    id: 2,
    name: "Property Photos - Downtown Penthouse",
    type: "ZIP",
    size: "45.2 MB",
    modified: "Yesterday",
    property: "Downtown Penthouse",
    icon: Image,
  },
  {
    id: 3,
    name: "Financial Analysis Q4 2024",
    type: "XLSX",
    size: "1.1 MB",
    modified: "3 days ago",
    property: null,
    icon: FileSpreadsheet,
  },
  {
    id: 4,
    name: "Client Contract - Emma Wilson",
    type: "PDF",
    size: "856 KB",
    modified: "1 week ago",
    property: null,
    icon: FileText,
  },
  {
    id: 5,
    name: "Inspection Report - Malibu Beach House",
    type: "PDF",
    size: "3.8 MB",
    modified: "2 weeks ago",
    property: "Malibu Beach House",
    icon: FileText,
  },
];

const folders = [
  { id: 1, name: "Contracts", files: 24, color: "bg-primary/10 text-primary" },
  { id: 2, name: "Property Photos", files: 156, color: "bg-success/10 text-success" },
  { id: 3, name: "Financial Reports", files: 12, color: "bg-warning/10 text-warning" },
  { id: 4, name: "Client Documents", files: 48, color: "bg-blue-500/10 text-blue-500" },
];

export default function Documents() {
  const [searchFocused, setSearchFocused] = useState(false);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Documents</h1>
          <p className="text-muted-foreground">Manage your files and documents</p>
        </div>
        <Button className="btn-primary-gradient gap-2">
          <Plus className="h-4 w-4" />
          Upload Document
        </Button>
      </div>

      {/* Search */}
      <div className="card-depth p-4">
        <div
          className={cn(
            "relative flex items-center rounded-xl border transition-all duration-200 max-w-md",
            searchFocused
              ? "border-primary ring-2 ring-primary/20"
              : "border-border bg-muted/50"
          )}
        >
          <Search className="absolute left-3 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search documents..."
            className="w-full bg-transparent py-2.5 pl-10 pr-4 text-sm outline-none placeholder:text-muted-foreground"
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
          />
        </div>
      </div>

      {/* Folders */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Folders</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {folders.map((folder, index) => (
            <DepthCard
              key={folder.id}
              className={cn("cursor-pointer animate-fade-in")}
              style={{ animationDelay: `${index * 50}ms` } as React.CSSProperties}
            >
              <DepthCardContent className="p-5">
                <div className="flex items-start gap-4">
                  <div className={cn("p-3 rounded-xl", folder.color)}>
                    <FolderOpen className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{folder.name}</h3>
                    <p className="text-sm text-muted-foreground">{folder.files} files</p>
                  </div>
                </div>
              </DepthCardContent>
            </DepthCard>
          ))}
        </div>
      </div>

      {/* Recent Documents */}
      <DepthCard>
        <DepthCardHeader>
          <DepthCardTitle>Recent Documents</DepthCardTitle>
        </DepthCardHeader>
        <DepthCardContent>
          <div className="space-y-2">
            {documents.map((doc, index) => {
              const DocIcon = doc.icon;
              return (
                <div
                  key={doc.id}
                  className={cn(
                    "flex items-center gap-4 p-4 rounded-xl transition-all duration-200",
                    "hover:bg-muted/50 cursor-pointer group animate-fade-in"
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="p-3 rounded-xl bg-primary/10 group-hover:bg-primary/15 transition-colors">
                    <DocIcon className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-foreground truncate">{doc.name}</h4>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span>{doc.type}</span>
                      <span>•</span>
                      <span>{doc.size}</span>
                      {doc.property && (
                        <>
                          <span>•</span>
                          <span className="truncate">{doc.property}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground hidden sm:block">
                    {doc.modified}
                  </span>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                      <Download className="h-4 w-4 text-muted-foreground" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </DepthCardContent>
      </DepthCard>
    </div>
  );
}
