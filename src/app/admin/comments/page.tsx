
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

import { getAllComments } from '@/lib/data-service';
import { deleteComment } from '@/lib/actions';
import type { Comment } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';
import { Trash, MessageSquare, ChevronLeft, Link as LinkIcon } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import AdminAuthGate from '../admin-auth-gate';

function getLinkForParentId(parentId: string): string {
    if (parentId.startsWith('anime-')) {
        const slug = parentId.replace('anime-', '');
        return `/anime/${slug}`;
    }
    if (parentId.startsWith('episode-')) {
        const parts = parentId.replace('episode-', '').split('-');
        const episodeId = parts.pop();
        const slug = parts.join('-');
        return `/anime/${slug}/${episodeId}`;
    }
    return '#';
}

function getContextFromParentId(parentId: string): string {
     if (parentId.startsWith('anime-')) {
        return 'Anime Page';
    }
    if (parentId.startsWith('episode-')) {
        const parts = parentId.replace('episode-', '').split('-');
        const episodeId = parts.pop();
        return `Episode ${episodeId}`;
    }
    return 'Unknown';
}


function ManageCommentsContent() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);


  const fetchComments = async () => {
    setLoading(true);
    try {
      const allComments = await getAllComments();
      setComments(allComments);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch comments.' });
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, []);
  
  const handleDelete = async (commentId: string) => {
    try {
        await deleteComment(commentId);
        toast({ title: 'Success', description: 'Comment deleted.' });
        fetchComments();
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error', description: error.message || 'Could not delete comment.' });
    }
  }


  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Button variant="outline" asChild>
          <Link href="/admin"><ChevronLeft /> Back to Dashboard</Link>
        </Button>
      </div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3"><MessageSquare /> Comment Management</h1>
        <p className="text-xl text-muted-foreground mt-1">Moderating all user comments.</p>
      </div>
      
      <Card>
        <CardHeader>
            <CardTitle>All Comments</CardTitle>
            <CardDescription>Found {comments.length} comments in the database.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Author</TableHead>
                        <TableHead>Comment</TableHead>
                        <TableHead>Context</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {loading ? (
                         <TableRow>
                            <TableCell colSpan={4} className="text-center h-24">Loading comments...</TableCell>
                        </TableRow>
                    ) : comments.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={4} className="text-center h-24">No comments found.</TableCell>
                        </TableRow>
                    ) : (
                        comments.map(comment => (
                            <TableRow key={comment.id}>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <Avatar>
                                            <AvatarImage src={comment.authorImage} alt={comment.authorName}/>
                                            <AvatarFallback>{comment.authorName.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-medium">{comment.authorName}</p>
                                            <p className="text-xs text-muted-foreground">{formatDistanceToNow(comment.createdAt)} ago</p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="max-w-sm">
                                    <p className="line-clamp-3">{comment.content}</p>
                                </TableCell>
                                <TableCell>
                                    <Badge variant="outline">{getContextFromParentId(comment.parentId)}</Badge>
                                </TableCell>
                                <TableCell className="text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Button variant="ghost" size="icon" asChild>
                                            <Link href={getLinkForParentId(comment.parentId)} target="_blank"><LinkIcon /></Link>
                                        </Button>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button variant="ghost" size="icon"><Trash className="text-destructive" /></Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    This action cannot be undone. This will permanently delete this comment.
                                                </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleDelete(comment.id)}>Delete</AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </CardContent>
      </Card>

    </div>
  );
}

export default function ManageCommentsPage() {
    return (
        <AdminAuthGate>
            <ManageCommentsContent />
        </AdminAuthGate>
    );
}
