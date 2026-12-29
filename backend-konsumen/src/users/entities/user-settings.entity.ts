import { Column, Entity, PrimaryColumn } from 'typeorm';

@Entity('user_settings')
export class UserSettings {
  @PrimaryColumn('text')
  userId: string;

  @Column('boolean', { default: true })
  pushOrderUpdates: boolean;

  @Column('boolean', { default: true })
  pushPromos: boolean;

  @Column('boolean', { default: false })
  darkMode: boolean;

  @Column('text', { default: 'id' })
  language: string;
}
