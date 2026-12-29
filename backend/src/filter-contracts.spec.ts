import { Model } from 'mongoose';
import { CommunityService } from './community/community.service';
import { Post } from './community/entities/post.entity';
import { Report } from './community/entities/report.entity';
import { CategoryService } from './media/category.service';
import { VideoCategoryDocument } from './media/entities/video-category.entity';
import { ShopService } from './shop/shop.service';
import { ItemDocument } from './shop/entities/item.entity';
import { UserDocument } from './users/entities/user.entity';

function queryModel<T>() {
  const exec = jest.fn().mockResolvedValue([]);
  const sort = jest.fn().mockReturnValue({ exec });
  const find = jest.fn().mockReturnValue({ sort });
  return { model: { find } as unknown as Model<T>, find };
}

describe('List filter contracts', () => {
  it('queries valid post and report filters and rejects unknown status values', async () => {
    const posts = queryModel<Post>();
    const reports = queryModel<Report>();
    const service = new CommunityService(posts.model, reports.model);
    await service.getPosts('APPROVED');
    await service.getPosts('ALL');
    await service.getReports('OPEN');
    await service.getReports('ALL');
    expect(posts.find.mock.calls).toEqual([[{ status: 'APPROVED' }], [{}]]);
    expect(reports.find.mock.calls).toEqual([[{ status: 'OPEN' }], [{}]]);
    expect(await service.getPosts('UNKNOWN')).toEqual([]);
    expect(await service.getReports('UNKNOWN')).toEqual([]);
    expect(posts.find).toHaveBeenCalledTimes(2);
    expect(reports.find).toHaveBeenCalledTimes(2);
  });

  it('queries all or a valid category and rejects unknown types', async () => {
    const categories = queryModel<VideoCategoryDocument>();
    const service = new CategoryService(categories.model);
    await service.findAll('cartoon');
    await service.findAll();
    expect(categories.find.mock.calls).toEqual([[{ type: 'cartoon' }], [{}]]);
    expect(await service.findAll('UNKNOWN')).toEqual([]);
    expect(categories.find).toHaveBeenCalledTimes(2);
  });

  it('queries all or a valid shop item type and rejects unknown types', async () => {
    const items = queryModel<ItemDocument>();
    const users = queryModel<UserDocument>();
    const service = new ShopService(items.model, users.model);
    await service.findAll('PET');
    await service.findAll('ALL');
    expect(items.find.mock.calls).toEqual([[{ type: 'PET' }], [{}]]);
    expect(await service.findAll('UNKNOWN')).toEqual([]);
    expect(items.find).toHaveBeenCalledTimes(2);
  });
});
