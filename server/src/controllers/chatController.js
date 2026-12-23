const prisma = require('../prisma');

// Get messages between logged in user and another user
exports.getConversation = async (req, res) => {
  try {
    const userId = req.user.id;
    const { partnerId } = req.params;

    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: userId, receiverId: partnerId },
          { senderId: partnerId, receiverId: userId }
        ]
      },
      orderBy: { createdAt: 'asc' },
      include: {
        sender: {
          select: { id: true, name: true, avatar: true, role: true }
        }
      }
    });

    // Mark received messages as read
    await prisma.message.updateMany({
      where: {
        senderId: partnerId,
        receiverId: userId,
        isRead: false
      },
      data: { isRead: true }
    });

    return res.json({ success: true, count: messages.length, messages });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to retrieve conversation.' });
  }
};

// Send message
exports.sendMessage = async (req, res) => {
  try {
    const senderId = req.user.id;
    const { receiverId, content, bookingRef } = req.body;

    if (!receiverId || !content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Recipient and message content are required.' });
    }

    const message = await prisma.message.create({
      data: {
        senderId,
        receiverId,
        content: content.trim(),
        bookingRef
      },
      include: {
        sender: {
          select: { id: true, name: true, avatar: true, role: true }
        }
      }
    });

    // Create notification for receiver
    await prisma.notification.create({
      data: {
        userId: receiverId,
        title: `New Message from ${req.user.name}`,
        message: content.length > 60 ? `${content.substring(0, 60)}...` : content,
        type: 'CHAT'
      }
    });

    return res.status(201).json({ success: true, message });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Failed to send message.' });
  }
};
