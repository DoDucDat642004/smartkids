import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Friendship,
  FriendshipDocument,
  FriendStatus,
} from './entities/friendship.entity';

@Injectable()
export class FriendsService {
  constructor(
    @InjectModel(Friendship.name)
    private friendModel: Model<FriendshipDocument>,
  ) {}

  async getFriends(userId: string) {
    const friendships = await this.friendModel
      .find({
        $or: [{ requester: userId }, { recipient: userId }],
        status: FriendStatus.ACCEPTED,
      })
      .populate('requester recipient', 'fullName avatar stats');

    // Map lại dữ liệu để FE dễ dùng
    type PopulatedFriend = {
      _id?: { toString(): string };
      fullName?: string;
      avatar?: string;
      stats?: { level?: number };
      isActive?: boolean;
      studentId?: string;
    };
    return friendships.map((f) => {
      const reqObj = f.requester as unknown as PopulatedFriend;
      const recObj = f.recipient as unknown as PopulatedFriend;
      const friend = reqObj?._id?.toString() === userId ? recObj : reqObj;
      return {
        id: friend._id,
        name: friend.fullName,
        avatar: friend.avatar || '👶',
        level: friend.stats?.level || 1,
        status: friend.isActive ? 'online' : 'offline',
        bio: friend.studentId,
      };
    });
  }

  async getRequests(userId: string) {
    const requests = await this.friendModel
      .find({
        recipient: userId,
        status: FriendStatus.PENDING,
      })
      .populate('requester', 'fullName avatar stats createdAt');

    return requests.map((r) => {
      const reqUser = r.requester as unknown as {
        _id?: unknown;
        fullName?: string;
        avatar?: string;
        stats?: { level?: number };
      };
      const reqDoc = r as unknown as { _id?: unknown; createdAt?: unknown };
      return {
        id: reqDoc._id,
        requesterId: reqUser?._id,
        name: reqUser?.fullName,
        avatar: reqUser?.avatar || '👶',
        level: reqUser?.stats?.level || 1,
        time: reqDoc.createdAt,
      };
    });
  }

  async sendRequest(userId: string, friendId: string) {
    if (userId === friendId)
      throw new BadRequestException('Không thể kết bạn với chính mình');

    const exists = await this.friendModel.findOne({
      $or: [
        { requester: userId, recipient: friendId },
        { requester: friendId, recipient: userId },
      ],
    });

    if (exists) throw new BadRequestException('Đã là bạn hoặc đã gửi lời mời');

    return new this.friendModel({
      requester: userId,
      recipient: friendId,
      status: FriendStatus.PENDING,
    }).save();
  }

  async acceptRequest(requestId: string, userId: string) {
    const request = await this.friendModel.findOne({
      _id: requestId,
      recipient: userId,
    });
    if (!request) throw new NotFoundException('Lời mời không tồn tại');

    request.status = FriendStatus.ACCEPTED;
    return request.save();
  }

  async removeFriend(userId: string, friendId: string) {
    // Xóa record bất kể ai là người gửi
    return this.friendModel.findOneAndDelete({
      $or: [
        { requester: userId, recipient: friendId },
        { requester: friendId, recipient: userId },
      ],
    });
  }

  async rejectRequest(requestId: string) {
    return this.friendModel.findByIdAndDelete(requestId);
  }
}
