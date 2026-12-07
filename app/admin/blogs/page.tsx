"use client"

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Trash2, Edit2, FileText, Search } from 'lucide-react';
import api from '@/lib/api';
import useSWR from 'swr';

const fetcher = (url: string) => api.get(url, { bypassCache: true }).then(res => res.data);

export default function AdminBlogListPage() {
  const { data: blogsData, error, mutate } = useSWR('/blogs', fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 10000,
  });
  const blogs = useMemo(() => (Array.isArray(blogsData) ? blogsData : []), [blogsData]);
  const [searchTerm, setSearchTerm] = useState('');
  const isLoading = !error && blogsData === undefined;
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this blog post?')) return;
    const previous = blogs;
    mutate(previous.filter((b: any) => b._id !== id), { revalidate: false });
    setMessage({ type: 'success', text: 'Blog post deleted.' });
    try {
      await api.delete(`/blogs/${id}`);
    } catch (error) {
      mutate(previous, { revalidate: false });
      setMessage({ type: 'error', text: 'Could not delete. Please try again.' });
    }
  };

  const filteredBlogs = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return q ? blogs.filter((b: any) => b.title?.toLowerCase().includes(q)) : blogs;
  }, [blogs, searchTerm]);

  if (isLoading) return <div className="text-xs font-bold uppercase tracking-widest animate-pulse">Loading Blog Posts...</div>;

  return (
    <div className="space-y-12">
      <div className="flex items-center justify-between border-b border-border pb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary uppercase tracking-tighter">Blog Posts</h1>
          <p className="text-xs font-bold text-accent uppercase tracking-[0.3em] mt-2">Manage Your Articles & News</p>
        </div>
        <Link 
          href="/admin/blogs/new" 
          className="px-8 py-4 bg-primary text-white text-[10px] font-bold uppercase tracking-widest hover:bg-accent transition-all shadow-xl flex items-center gap-3"
        >
          <Plus className="w-4 h-4" /> Write New Post
        </Link>
      </div>

      {message.text && (
        <div className={`p-4 text-xs font-bold uppercase tracking-widest border-l-4 ${message.type === 'success' ? 'bg-green-50 text-green-700 border-green-500' : 'bg-red-50 text-red-700 border-red-500'}`}>
          {message.text}
        </div>
      )}

      <div className="bg-white p-8 border border-border">
         <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
               type="text"
               placeholder="Search blog posts..."
               className="w-full pl-12 pr-6 py-4 bg-muted/20 border border-border focus:border-accent outline-none text-xs font-bold"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
            />
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
         {filteredBlogs.map((blog, idx) => (
            <div key={blog._id} className="bg-white border border-border flex flex-col group h-full">
               <div className="aspect-[16/10] relative overflow-hidden bg-muted flex items-center justify-center">
                  {blog.image ? (
                    <img src={blog.image} alt={blog.title} className="w-full h-full object-cover" />
                  ) : (
                    <FileText className="w-8 h-8 text-muted-foreground/40" />
                  )}
                  <div className="absolute top-4 left-4 flex gap-2">
                     <span className="px-2 py-1 bg-primary text-white text-[8px] font-bold uppercase tracking-widest">{new Date(blog.date).toLocaleDateString()}</span>
                  </div>
               </div>
               <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                     <h3 className="text-lg font-bold text-primary uppercase tracking-tight mb-4 group-hover:text-accent transition-colors line-clamp-2">{blog.title}</h3>
                     <p className="text-[10px] text-muted-foreground italic line-clamp-3 mb-6">{blog.excerpt}</p>
                  </div>
                  <div className="flex justify-between items-center border-t border-border pt-4">
                     <span className="text-[9px] font-extrabold text-accent uppercase tracking-widest">Published</span>
                     <div className="flex gap-2">
                        <Link href={`/admin/blogs/${blog._id}`} className="p-2 text-primary hover:bg-muted transition-colors">
                           <Edit2 className="w-4 h-4" />
                        </Link>
                        <button onClick={() => handleDelete(blog._id)} className="p-2 text-red-500 hover:bg-red-50 transition-colors">
                           <Trash2 className="w-4 h-4" />
                        </button>
                     </div>
                  </div>
               </div>
            </div>
         ))}
         {filteredBlogs.length === 0 && (
           <div className="col-span-full py-16 bg-white border border-dashed border-border text-center text-xs font-bold text-muted-foreground uppercase tracking-widest">
             No blog posts found.
           </div>
         )}
      </div>
    </div>
  );
}
