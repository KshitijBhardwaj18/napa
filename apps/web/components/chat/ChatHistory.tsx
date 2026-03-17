'use client';

import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { SidebarMenu } from '@repo/ui/components/sidebar';
import { ChatItem } from './ChatItem';
import useSWRInfinite from 'swr/infinite';
import { ChatService, GetChatsResponse } from '@/services';
import { LoaderIcon, Trash2 } from 'lucide-react';
import { useDeleteChat, useUpdateChat } from '@/queries/chat';
import { CustomAlertDialog } from '../general/CustomAlertDialog';
import { useRedirect } from '@/hooks/useRedirect';

export function getChatHistoryPaginationKey(
  pageIndex: number,
  previousPageData: GetChatsResponse | null,
  searchQuery?: string,
) {
  if (previousPageData && previousPageData.pagination.hasNextPage === false) {
    return null;
  }

  const page = pageIndex === 0 ? '1' : String(pageIndex + 1);

  return searchQuery ? `${page}-${searchQuery}` : page;
}

export function ChatHistory({ searchQuery }: { searchQuery: string }) {
  const { id } = useParams();
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const {
    data: paginatedChatHistories,
    setSize,
    isValidating,
    isLoading,
    mutate,
  } = useSWRInfinite<GetChatsResponse>(
    (pageIndex, previousPageData) => getChatHistoryPaginationKey(pageIndex, previousPageData, searchQuery),
    async (key) => {
      const [page] = key.split('-');
      const res = await ChatService.getChats({
        limit: 10,
        page: Number(page),
        searchQuery,
      });
      if (res) {
        return res;
      } else {
        return {
          chats: [],
          pagination: {
            hasNextPage: false,
            hasPreviousPage: false,
            totalPages: 0,
            totalItems: 0,
            limit: 10,
            page: 1,
            total: 0,
          },
        };
      }
    },
    {
      fallbackData: [],
      revalidateFirstPage: true,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      persistSize: true,
    },
  );

  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const { redirectToAIAssistant } = useRedirect();

  const hasReachedEnd = paginatedChatHistories
    ? paginatedChatHistories.some((page) => page.pagination.hasNextPage === false)
    : false;

  const hasEmptyChatHistory = paginatedChatHistories
    ? paginatedChatHistories.every((page) => page.chats.length === 0)
    : false;

  const { mutate: deleteChat, isPending: isDeletingChat } = useDeleteChat();
  const { mutate: updateChat } = useUpdateChat();

  const handleEdit = (chatId: string, newTitle: string) => {
    updateChat(
      { chatId, body: { title: newTitle } },
      {
        onSuccess: () => {
          mutate();
        },
      },
    );
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteChat(deleteId, {
      onSuccess: () => {
        mutate((chatHistories) => {
          if (chatHistories) {
            return chatHistories.map((chatHistory) => ({
              ...chatHistory,
              chats: chatHistory.chats.filter((chat) => chat.id !== deleteId),
            }));
          }
        });
        setShowDeleteDialog(false);
        setDeleteId(null);
        if (deleteId === id) {
          redirectToAIAssistant();
        }
      },
    });
  };

  useEffect(() => {
    if (!loadMoreRef.current || hasReachedEnd || isValidating) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isValidating && !hasReachedEnd) {
          setSize((size) => size + 1);
        }
      },
      {
        threshold: 0.1,
        rootMargin: '100px', // Start loading 100px before the element is visible
      },
    );

    observer.observe(loadMoreRef.current);

    return () => {
      if (loadMoreRef.current) {
        observer.unobserve(loadMoreRef.current);
      }
    };
  }, [hasReachedEnd, isValidating, setSize]);

  if (isLoading) {
    return (
      <div>
        {[44, 32, 28, 64, 52].map((item) => (
          <div key={item} className='flex h-8 items-center gap-2 rounded-md px-2'>
            <div
              className='bg-sidebar-accent-foreground/10 h-4 max-w-[--skeleton-width] flex-1 rounded-md'
              style={
                {
                  '--skeleton-width': `${item}%`,
                } as React.CSSProperties
              }
            />
          </div>
        ))}
      </div>
    );
  }

  if (hasEmptyChatHistory) {
    return (
      <div className='text-muted-foreground flex w-full flex-row items-center justify-center gap-2 text-sm'>
        Your conversations will appear here once you start chatting!
      </div>
    );
  }

  return (
    <>
      <div className='no-scrollbar'>
        <SidebarMenu className='no-scrollbar'>
          {paginatedChatHistories &&
            (() => {
              const chatsFromHistory = paginatedChatHistories.flatMap(
                (paginatedChatHistory) => paginatedChatHistory.chats,
              );

              const uniqueChats = Array.from(new Map(chatsFromHistory.map((chat) => [chat.id, chat])).values());

              return (
                uniqueChats.length > 0 && (
                  <div className='flex flex-col gap-2 no-scrollbar'>
                    {uniqueChats.map((chat, index) => (
                      <ChatItem
                        key={index}
                        chat={chat}
                        onRename={(newTitle) => handleEdit(chat.id, newTitle)}
                        isActive={chat.id === id}
                        onDelete={() => {
                          setDeleteId(chat.id);
                          setShowDeleteDialog(true);
                        }}
                      />
                    ))}
                  </div>
                )
              );
            })()}
        </SidebarMenu>

        <div ref={loadMoreRef} className='h-10 w-full' />
        {!hasReachedEnd && (
          <div className='flex flex-row items-center gap-2 p-2 text-zinc-500 dark:text-zinc-400'>
            <div className='animate-spin'>
              <LoaderIcon />
            </div>
            <div>Loading Chats...</div>
          </div>
        )}
      </div>

      <CustomAlertDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        isLoading={isDeletingChat}
        icon={<Trash2 className='size-8 text-destructive' />}
        title='Delete Confirmation'
        headingClassName='text-destructive'
        description='Are you sure you want to delete this chat?'
        cancelText='Cancel'
        confirmText='Delete'
      />
    </>
  );
}
