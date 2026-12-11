import { useState, useEffect } from "react";
import useGet from "../hooks/useGet";
import usePut from "../hooks/usePut";
import { useDispatch, useSelector } from "react-redux";
import { setLoading, setMessage } from "../redux/slices/messageSlice";
import type { Message } from "../types/Message";
import type { RootState } from "../redux/store";
import { MdReply, MdEdit } from "react-icons/md";

// Object that groups messages by user id
interface GroupedMessages {
  [userId: string]: Message[];
}

const AdminInbox = () => {
  // Get the loading status of the messages from redux
  const { loading: messageLoading } = useSelector(
    (state: RootState) => state.message
  );

  // Get the token from redux
  const { token } = useSelector((state: RootState) => state.auth);

  const dispatch = useDispatch();

  const Database_API_URL = import.meta.env.VITE_DATABASE_API_URL;

  // State for all messages
  const [messages, setMessages] = useState<Message[]>([]);

  // State for the admin replies
  const [replyText, setReplyText] = useState("");

  // Id of the message that is being edited
  const [activeMessageId, setActiveMessageId] = useState<string | null>(null);

  // Save the old reply before editing
  const [originalReply, setOriginalReply] = useState("");

  // Message that shows if the reply worked
  const [replyStatus, setReplyStatus] = useState<"success" | "error" | "">("");

  // Get all messages from the backend
  const {
    data,
    error: fetchError,
    loading: fetchLoading,
    fetchData,
  } = useGet<Message[]>(
    `${Database_API_URL}/api/message/all`,
    messageLoading,
    "",
    token || ""
  );

  // To update a reply
  const { loading: putLoading, updateData } = usePut(
    activeMessageId
      ? `${Database_API_URL}/api/message/reply/${activeMessageId}`
      : ""
  );

  // Get the messages with fetch
  useEffect(() => {
    if (messageLoading) {
      fetchData();
      dispatch(setLoading(false));
    }
  }, [messageLoading]);

  // When data arrives, update the local state and the redux store
  useEffect(() => {
    if (data) {
      setMessages(data);
      dispatch(setMessage(data));
    }
  }, [data]);

  // Group the messages by user
  const groupedMessages: GroupedMessages = messages.reduce((groups, msg) => {
    const id = msg.userId._id;
    if (!groups[id]) groups[id] = [];
    groups[id].push(msg);
    return groups;
  }, {} as GroupedMessages);

  // The user clicks reply or edit
  const handleReplyClick = (messageId: string, currentReply: string = "") => {
    setActiveMessageId(messageId);
    setReplyText(currentReply);
    setOriginalReply(currentReply);
    setReplyStatus("");
  };

  // The user sends a reply
  const handleReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeMessageId) return;

    try {
      setMessages((prev) =>
        prev.map((msg) =>
          msg._id === activeMessageId
            ? {
                ...msg,
                adminReply: replyText,
                repliedAt: new Date().toISOString(),
              }
            : msg
        )
      );

      // Send the update to the backend
      await updateData({ reply: replyText });
      setReplyStatus("success");
    } catch (error) {
      console.error(error);
      // Go back if there was an error
      setMessages((prev) =>
        prev.map((msg) =>
          msg._id === activeMessageId
            ? {
                ...msg,
                adminReply: originalReply,
              }
            : msg
        )
      );
      setReplyStatus("error");
    } finally {
      setActiveMessageId(null);
    }
  };

  // Cancel click
  const handleCancel = () => {
    if (originalReply) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg._id === activeMessageId
            ? {
                ...msg,
                adminReply: originalReply,
              }
            : msg
        )
      );
    }
    setActiveMessageId(null);
  };

  // Show loading
  if (fetchLoading)
    return (
      <div className="text-center mt-5">
        <div
          className="spinner-border text-warning"
          id="spinner-size"
          role="status"
        >
          <span className="visually-hidden">Loading messages...</span>
        </div>
      </div>
    );

  // Show an error if getting the data failed
  if (fetchError)
    return (
      <div className="alert alert-danger" role="alert">
        Error retrieving messages: {fetchError}
      </div>
    );

  return (
    <div className="container my-4">
      {/* Show status messages */}
      {replyStatus === "success" && (
        <div className="alert alert-success" role="alert">
          Reply saved!
        </div>
      )}
      {replyStatus === "error" && (
        <div className="alert alert-danger" role="alert">
          Failed to save reply!
        </div>
      )}

      <h2 className="mb-4">Admin Messages</h2>

      {/* Show text if there are no messages */}
      {messages.length === 0 ? (
        <div className="alert alert-warning" role="alert">
          There are no new messages!
        </div>
      ) : (
        // Show the grouped messages
        Object.entries(groupedMessages).map(([userId, userMessages]) => (
          <div key={userId} className="card mb-4 shadow-sm">
            <div className="card-header bg-secondary text-white">
              <h1 className="mb-0 fs-3">
                Customer: {userMessages[0].userId.email}
              </h1>
            </div>
            <div className="card-body">
              {userMessages
                .sort(
                  (a, b) =>
                    new Date(a.createdAt).getTime() -
                    new Date(b.createdAt).getTime()
                )
                .map((msg) => (
                  <div key={msg._id} className="mb-3 border-bottom pb-2">
                    <h6 className="card-subtitle mb-1 text-primary">
                      <strong className="text-black">Subject:</strong>{" "}
                      {msg.subject}
                    </h6>
                    <p className="mb-0">
                      <strong>Customer's name:</strong> {msg.userId.name} (
                      {msg.userId.email})
                    </p>
                    <p className="mb-1">
                      <strong>Message:</strong> {msg.message}
                    </p>
                    <p className="mb-1">
                      <strong>Admin's answer:</strong>{" "}
                      {msg.adminReply ? (
                        <span className="text-success">{msg.adminReply}</span>
                      ) : (
                        <span className="text-muted">Not answered yet</span>
                      )}
                    </p>
                    <small className="text-muted">
                      Sent: {new Date(msg.createdAt).toLocaleString()}
                    </small>

                    {/* Show the reply field if it is active */}
                    {activeMessageId === msg._id ? (
                      <form onSubmit={handleReplySubmit} className="mt-2">
                        <textarea
                          className="form-control mb-2"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          required
                          rows={3}
                          placeholder="Write your reply"
                          disabled={putLoading}
                        />
                        <button
                          type="submit"
                          className="btn btn-primary me-2"
                          disabled={putLoading}
                        >
                          {putLoading ? "Saving..." : "Save Reply"}
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={handleCancel}
                          disabled={putLoading}
                        >
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <>
                        <br />
                        <button
                          className={`btn mt-2 ${
                            msg.adminReply
                              ? "btn-outline-warning"
                              : "btn-outline-primary"
                          }`}
                          onClick={() =>
                            handleReplyClick(msg._id, msg.adminReply || "")
                          }
                        >
                          {msg.adminReply ? (
                            <>
                              <MdEdit /> Edit Reply
                            </>
                          ) : (
                            <>
                              <MdReply /> Reply
                            </>
                          )}
                        </button>
                      </>
                    )}
                  </div>
                ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default AdminInbox;
