
'use client';

import { useState, useEffect } from 'react';
import { useUser, SignInButton } from '@clerk/nextjs';
import { addComment, deleteComment, isAdmin } from '@/lib/actions';
import { getComments } from '@/lib/data-service';
import type { Comment } from '@/lib/types';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar';
import { Loader2, MessageSquare, Trash } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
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
import { toast } from '@/hooks/use-toast';

interface CommentsProps {
    parentId: string;
}

function CommentSkeleton() {
    return (
        <div className="flex gap-4">
            <Avatar className="h-10 w-10">
                <div className="w-full h-full rounded-full bg-muted animate-pulse"></div>
            </Avatar>
            <div className="flex-1 space-y-2">
                <div className="h-4 w-1/4 rounded bg-muted animate-pulse"></div>
                <div className="h-4 w-full rounded bg-muted animate-pulse"></div>
            </div>
        </div>
    )
}

export function Comments({ parentId }: CommentsProps) {
    const { user, isSignedIn } = useUser();
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isMounted, setIsMounted] = useState(false);
    const [userIsAdmin, setUserIsAdmin] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        const checkAdminStatus = async () => {
            if(isSignedIn) {
                const adminStatus = await isAdmin();
                setUserIsAdmin(adminStatus);
            }
        }
        checkAdminStatus();
    }, [isSignedIn]);

    const fetchComments = async () => {
        setIsLoading(true);
        const fetchedComments = await getComments(parentId);
        setComments(fetchedComments);
        setIsLoading(false);
    };

    useEffect(() => {
        if (parentId) {
            fetchComments();
        }
    }, [parentId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim() || !user || !isSignedIn) return;

        setIsSubmitting(true);
        try {
            await addComment({
                parentId,
                authorId: user.id,
                authorName: user.fullName || "Anonymous",
                authorImage: user.imageUrl,
                content: newComment,
            });
            setNewComment('');
            fetchComments(); // Refresh comments after posting
        } catch (error) {
            console.error("Failed to post comment:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not post your comment.'})
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const handleDelete = async (commentId: string) => {
        try {
            await deleteComment(commentId);
            toast({ title: 'Success', description: 'Comment deleted.' });
            fetchComments(); // Refresh comments
        } catch (error) {
            console.error("Failed to delete comment:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not delete the comment.'})
        }
    }
    
    return (
        <div className="space-y-8">
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
                <MessageSquare /> Comments ({comments.length})
            </h2>

            {isMounted && (
                <>
                {isSignedIn ? (
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div className="flex gap-4">
                            <Avatar>
                                <AvatarImage src={user?.imageUrl} alt={user?.fullName || ''} />
                                <AvatarFallback>{user?.fullName?.charAt(0) || 'U'}</AvatarFallback>
                            </Avatar>
                            <Textarea
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Add a public comment..."
                                className="flex-1"
                                rows={3}
                                disabled={isSubmitting}
                            />
                        </div>
                        <div className="flex justify-end">
                            <Button type="submit" disabled={isSubmitting || !newComment.trim()}>
                                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Post Comment
                            </Button>
                        </div>
                    </form>
                ) : (
                    <div className="text-center p-8 border-2 border-dashed rounded-lg">
                        <p className="text-muted-foreground">You must be logged in to post a comment.</p>
                        <SignInButton mode="modal">
                            <Button className="mt-4">Sign In</Button>
                        </SignInButton>
                    </div>
                )}
                </>
            )}


            <div className="space-y-6">
                {isLoading ? (
                    Array.from({ length: 3 }).map((_, i) => <CommentSkeleton key={i} />)
                ) : comments.length > 0 ? (
                    comments.map(comment => (
                        <div key={comment.id} className="flex gap-4 items-start group">
                            <Avatar className="h-10 w-10">
                                <AvatarImage src={comment.authorImage} />
                                <AvatarFallback>{comment.authorName.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                                <div className="flex items-center gap-2">
                                    <p className="font-semibold">{comment.authorName}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                                    </p>
                                </div>
                                <p className="text-sm mt-1">{comment.content}</p>
                            </div>
                             {isSignedIn && (userIsAdmin || user.id === comment.authorId) && (
                                 <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Trash className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                                        </Button>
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
                            )}
                        </div>
                    ))
                ) : (
                    <div className="text-center text-muted-foreground py-10">
                        No comments yet. Be the first to start the conversation!
                    </div>
                )}
            </div>
        </div>
    );
}
