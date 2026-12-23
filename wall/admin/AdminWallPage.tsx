import React, {useCallback, useEffect, useState} from 'react';
import {ArrowLeft, Ban, Check, EyeOff, RefreshCw, X} from 'lucide-react';
import {adminListPosts, adminModeratePost, WallPostRecord} from '../api';

type AdminPost = WallPostRecord & {
  report_count: number;
  report_reasons: string[];
};

export const AdminWallPage: React.FC<{onClose: () => void}> = ({onClose}) => {
  const [posts, setPosts] = useState<AdminPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await adminListPosts();
      setPosts(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin access required.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (
    postId: string,
    action: 'approve' | 'reject' | 'hide' | 'ban_user',
  ) => {
    setBusyId(postId);
    try {
      await adminModeratePost(postId, action);
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Moderation failed.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] bg-[#F1F5F9] overflow-y-auto p-3 sm:p-5 font-notebook text-[#1E293B]">
      <div className="max-w-4xl mx-auto flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-2 bg-[#FDF8EC] border-2 border-[#2B2B2B] rounded-xl px-4 py-3 shadow-[3px_3px_0px_#2B2B2B]">
          <div>
            <h1 className="font-stamp text-3xl font-bold leading-none">
              Wall Moderation
            </h1>
            <p className="text-xs font-bold text-[#64748B]">
              /admin/wall — pending &amp; reported cards
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={load}
              className="min-h-[44px] px-3 rounded-xl bg-white border-2 border-[#2B2B2B] font-bold inline-flex items-center gap-1 cursor-pointer">
              <RefreshCw size={15} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-3 rounded-xl bg-[#FBE98A] border-2 border-[#2B2B2B] font-bold inline-flex items-center gap-1 cursor-pointer">
              <ArrowLeft size={15} />
              <span>Back</span>
            </button>
          </div>
        </header>

        {error && (
          <div className="rounded-xl bg-[#FEE2E2] border-2 border-[#DC2626] p-3 text-sm font-bold text-[#991B1B]">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-center font-bold py-8">Loading moderation queue...</p>
        ) : posts.length === 0 ? (
          <div className="rounded-xl bg-[#FDF8EC] border-2 border-[#2B2B2B] p-8 text-center font-bold text-[#475569]">
            All clear! No pending or reported posts.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {posts.map((post) => (
              <div
                key={post.id}
                className="rounded-xl bg-[#FDF8EC] border-2 border-[#2B2B2B] shadow-[3px_3px_0px_#2B2B2B] p-3 flex flex-col gap-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-base">
                      {post.card.nickname} · {post.card.result} ({post.card.grade})
                    </div>
                    <div className="text-xs font-semibold text-[#64748B]">
                      Status: <span className="uppercase">{post.status}</span> · Reports:{' '}
                      <span className="text-[#DC2626]">{post.report_count}</span>
                    </div>
                  </div>
                </div>

                {post.signed_url && (
                  <img
                    src={post.signed_url}
                    alt={`Pending photo from ${post.card.nickname}`}
                    className="w-full max-h-60 object-contain rounded-lg border-2 border-[#2B2B2B] bg-white"
                  />
                )}

                {post.report_reasons.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {post.report_reasons.map((r, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded-full bg-[#FEE2E2] border border-[#DC2626] text-[11px] font-bold text-[#991B1B]">
                        {r}
                      </span>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={busyId === post.id}
                    onClick={() => act(post.id, 'approve')}
                    className="min-h-[44px] rounded-xl bg-[#16A34A] text-white border-2 border-[#2B2B2B] font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50">
                    <Check size={15} />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === post.id}
                    onClick={() => act(post.id, 'reject')}
                    className="min-h-[44px] rounded-xl bg-[#DC2626] text-white border-2 border-[#2B2B2B] font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50">
                    <X size={15} />
                    <span>Reject</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === post.id}
                    onClick={() => act(post.id, 'hide')}
                    className="min-h-[44px] rounded-xl bg-[#FBE98A] border-2 border-[#2B2B2B] font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50">
                    <EyeOff size={15} />
                    <span>Hide</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === post.id}
                    onClick={() => act(post.id, 'ban_user')}
                    className="min-h-[44px] rounded-xl bg-[#1E293B] text-white border-2 border-[#2B2B2B] font-bold inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50">
                    <Ban size={15} />
                    <span>Ban user</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
