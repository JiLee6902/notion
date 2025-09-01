```markdown
# Junie AI Assistant - Watch Backend Coding Rules

## Project Context
**NestJS Monorepo** với TypeScript 5.8.3, bao gồm:
- Apps: cms-api, client-api, background-worker, payment-processor, tracking-processor
- Libs: common, database, error, logger, redis, upload-s3, kafka-core, shared-dto, portone, dhl-express

---

## Code Architecture

### Domain Structure
```

domain/
├── controller/    # HTTP controllers
├── service/      # Business logic
├── repository/   # Data access
├── dto/         # Data transfer objects
├── guard/       # Auth guards
└── module.ts    # Module definition
```
### Naming Conventions
- **Files**: `user-profile.service.ts`
- **Classes**: `UserProfileService`
- **Methods**: `getUserProfile`
- **Constants**: `MAX_RETRY_ATTEMPTS`

---

## Required Patterns

### Controllers
```typescript
@Controller('/api/v1/users')
@ApiTags('Users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID' })
  async getUserById(@Param('id', ParseIntPipe) id: number) {
    return this.userService.getUserById(id);
  }
}
```

### Services
```


### Services
```typescript
@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  async getUserById(id: number): Promise<UserEntity> {
    try {
      const user = await this.userRepository.findById(id);
      if (!user) {
        throw new HttpException('User not found', HttpStatus.NOT_FOUND);
      }
      return user;
    } catch (error) {
      this.logger.error(`Failed to get user ${id}`, error);
      throw error;
    }
  }
}
```


### Repositories
```typescript
@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async findById(id: number): Promise<UserEntity | null> {
    return this.userRepository.findOne({ where: { id } });
  }
}
```


### Entities
```typescript
@Entity('user')
export class UserEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```


### DTOs
```typescript
export class CreateUserDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @MinLength(2)
  name: string;
}
```


---

## Import Rules

### Always Use Aliases
```typescript
// ✅ Correct
import { CommonService } from '@watch/common';
import { DatabaseModule } from '@watch/database';
import { RedisService } from '@watch/redis';

// ❌ Wrong
import { CommonService } from '../../../libs/common/src';
```


---

## Required Features

### Error Handling
```typescript
throw new HttpException('User not found', HttpStatus.NOT_FOUND);
throw new BadRequestException('Invalid input data');
throw new UnauthorizedException('Access token required');
```


### Validation
```typescript
@Post()
@UsePipes(new ValidationPipe())
async createUser(@Body() createUserDto: CreateUserDto) {
  return this.userService.createUser(createUserDto);
}
```


### Authentication
```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class AdminController {}
```


### Swagger Documentation
```typescript
@ApiTags('Users')
@ApiOperation({ summary: 'Create user' })
@ApiResponse({ status: 201, type: UserResponseDto })
```


---

## Code Quality Rules

### Must Do
- ✅ Use dependency injection
- ✅ Implement error handling
- ✅ Add input validation
- ✅ Include Swagger docs
- ✅ Write async/await code
- ✅ Use TypeScript types

### Never Do
- ❌ Business logic in controllers
- ❌ Use `any` types
- ❌ Ignore error handling
- ❌ Skip input validation
- ❌ Use relative imports for libs
- ❌ Commit console.log

---

## Testing Pattern
```typescript
describe('UserService', () => {
  let service: UserService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [UserService, mockUserRepository],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  it('should return user when found', async () => {
    // Arrange, Act, Assert
  });
});
```


---

## Module Structure
```typescript
@Module({
  imports: [TypeOrmModule.forFeature([UserEntity])],
  controllers: [UserController],
  providers: [UserService, UserRepository],
  exports: [UserService],
})
export class UserModule {}
```


---

## Priority Checklist
1. 🔐 Security (Auth, validation)
2. 🚨 Error handling
3. 📝 TypeScript types
4. 🏗️ Clean architecture
5. ⚡ Performance
6. 📖 Documentation
7. 🧪 Tests
8. 💅 Code style
```
