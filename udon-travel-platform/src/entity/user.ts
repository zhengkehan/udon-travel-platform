import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity({ name: 'user' })
export class User {
  @PrimaryGeneratedColumn('uuid', { comment: '用户ID' })
  id: string;

  @Column({ type: 'varchar', length: 128, unique: true, comment: '微信openid' })
  openid: string;

  @Column({ type: 'varchar', length: 64, nullable: true, comment: '微信昵称' })
  nickname: string;

  @Column({ type: 'varchar', length: 512, nullable: true, comment: '头像URL' })
  avatar: string;

  @Column({ type: 'tinyint', default: 0, comment: '是否管理员：0否 1是' })
  isAdmin: number;

  @CreateDateColumn({ comment: '创建时间' })
  createTime: Date;
}
