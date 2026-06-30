import React, { useState, useEffect } from "react";
import {
  FolderOpen,
  Plus,
  FileText,
  Mail,
  Award,
  Link as LinkIcon,
  Trash2,
  Calendar,
  ExternalLink,
  ChevronLeft
} from "lucide-react";
import { api, type Document } from "../services/api.js";
import { useToast } from "../components/Toast.js";

const DOC_TYPES = ["Resume", "Cover Letter", "Certificate", "Portfolio Link"] as const;
type DocType = typeof DOC_TYPES[number];

const formatAssetUrl = (url: string | undefined | null) => {
  if (!url) return "";
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("/") ||
    url.startsWith("file://")
  ) {
    return url;
  }
  if (/^[a-zA-Z]:[/\\]/.test(url)) {
    return `file:///${url.replace(/\\/g, "/")}`;
  }
  return `http://${url}`;
};

export const Documents: React.FC = () => {
  const [docs, setDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<DocType>("Resume");
  const [linkUrl, setLinkUrl] = useState("");
  const [fileUrl, setFileUrl] = useState("");

  const { showToast } = useToast();

  const loadDocs = async () => {
    try {
      setLoading(true);
      const data = await api.documents.list();
      setDocs(data);
    } catch (err) {
      showToast("Failed to fetch documents.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocs();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this document?")) {
      try {
        await api.documents.delete(id);
        showToast("Document deleted.", "success");
        loadDocs();
      } catch (err) {
        showToast("Failed to delete document.", "error");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast("Document name is required.", "error");
      return;
    }

    try {
      await api.documents.create({
        name,
        type,
        linkUrl: linkUrl || undefined,
        fileUrl: fileUrl || undefined
      });
      showToast("Document added successfully!", "success");
      setIsModalOpen(false);
      setName("");
      setLinkUrl("");
      setFileUrl("");
      loadDocs();
    } catch (err) {
      showToast("Failed to add document.", "error");
    }
  };

  const getIcon = (docType: string) => {
    switch (docType) {
      case "Resume":
        return { icon: FileText, color: "text-violet-600 bg-violet-50 dark:bg-violet-950/20" };
      case "Cover Letter":
        return { icon: Mail, color: "text-blue-600 bg-blue-50 dark:bg-blue-950/20" };
      case "Certificate":
        return { icon: Award, color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20" };
      default:
        return { icon: LinkIcon, color: "text-amber-600 bg-amber-50 dark:bg-amber-950/20" };
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50 md:text-2xl">
            Documents Hub
          </h2>
          <p className="text-slate-500 text-sm mt-0.5">
            Store cover letters, resume revisions, certificates, and personal design portfolio links.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-violet-500/10 cursor-pointer"
        >
          <Plus size={16} /> Add Document
        </button>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-violet-600" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {docs.length > 0 ? (
            docs.map((doc) => {
              const { icon: Icon, color } = getIcon(doc.type);
              return (
                <div
                  key={doc.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between gap-4 group"
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-xl ${color}`}>
                      <Icon size={20} />
                    </div>
                    <div className="space-y-1 min-w-0 flex-1">
                      <span className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                        {doc.type}
                      </span>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-snug truncate" title={doc.name}>
                        {doc.name}
                      </h4>
                      <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-1">
                        <Calendar size={12} />
                        <span>
                          {new Date(doc.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric"
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions & Links */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                    {doc.linkUrl || doc.fileUrl ? (
                      <a
                        href={formatAssetUrl(doc.linkUrl || doc.fileUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[10px] font-bold text-violet-600 dark:text-violet-400 hover:text-violet-800 flex items-center gap-1"
                      >
                        Open Asset <ExternalLink size={12} />
                      </a>
                    ) : (
                      <span className="text-[10px] text-slate-400 italic">No asset linked</span>
                    )}

                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="p-1 rounded text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete document"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-400 shadow-sm flex flex-col items-center justify-center py-20">
              <FolderOpen size={42} className="text-slate-300 dark:text-slate-700 mb-3" />
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                No Stored Documents
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Upload your resumes, save links to cover letters, or record key certificate links to keep files organized in one dashboard.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ADD DOCUMENT REFERENCE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl w-full max-w-md">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">
                Add Document Reference
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
              >
                <ChevronLeft size={20} className="rotate-180" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              {/* Document Name */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-600 dark:text-slate-300">Document Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Master Resume - Full Stack"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
                />
              </div>

              {/* Document Type */}
              <div className="space-y-1">
                <label className="font-semibold text-slate-600 dark:text-slate-300">Document Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as DocType)}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
                >
                  {DOC_TYPES.map((t) => (
                    <option
                      key={t}
                      value={t}
                      className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                    >
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* File Path or URL */}
              {type === "Portfolio Link" ? (
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600 dark:text-slate-300">Portfolio URL Link</label>
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="https://myportfolio.com"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
                  />
                </div>
              ) : (
                <div className="space-y-1">
                  <label className="font-semibold text-slate-600 dark:text-slate-300">File Path / URL Link</label>
                  <input
                    type="text"
                    value={fileUrl}
                    onChange={(e) => setFileUrl(e.target.value)}
                    placeholder="e.g. C:/documents/resume.pdf or https://..."
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 rounded-xl focus:outline-none focus:border-violet-500 dark:text-slate-200"
                  />
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl font-semibold text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-semibold shadow-md shadow-violet-500/10 cursor-pointer"
                >
                  Add Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
