import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UserRole } from '@prisma/client';
import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import { PrismaService } from '../prisma/prisma.service';
import { AuthenticatedUser } from './auth.types';

type SupabaseDatabase = {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: Record<string, never>;
  };
};

@Injectable()
export class SupabaseAuthService {
  private readonly supabase: SupabaseClient<SupabaseDatabase, 'public'>;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    const supabaseUrl = this.configService.getOrThrow<string>('SUPABASE_URL');
    const supabaseAnonKey =
      this.configService.getOrThrow<string>('SUPABASE_ANON_KEY');

    this.supabase = createClient<SupabaseDatabase, 'public'>(
      supabaseUrl,
      supabaseAnonKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      },
    );
  }

  async verifyAccessToken(accessToken: string): Promise<AuthenticatedUser> {
    const {
      data: { user },
      error,
    } = await this.supabase.auth.getUser(accessToken);

    if (error || !user?.email) {
      throw new UnauthorizedException('Invalid Supabase access token');
    }

    const profile = await this.prisma.profile.upsert({
      where: { id: user.id },
      update: {
        email: user.email,
      },
      create: {
        id: user.id,
        email: user.email,
        nickname: this.getNickname(user),
        role: UserRole.MEMBER,
      },
    });

    return {
      id: profile.id,
      email: profile.email,
      nickname: profile.nickname,
      role: profile.role,
    };
  }

  private getNickname(user: { email?: string; user_metadata?: Record<string, unknown> }): string {
    const nickname = user.user_metadata?.nickname;

    if (typeof nickname === 'string' && nickname.trim()) {
      return nickname.trim();
    }

    return user.email?.split('@')[0] || 'member';
  }
}
