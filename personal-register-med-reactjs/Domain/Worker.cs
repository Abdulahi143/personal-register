namespace PersonalRegister.Domain;

public enum ShiftType { DAY, NIGHT }
public enum WorkerStatus { ACTIVE, DECEASED, TERMINATED }

public record Worker(
    string Id,
    string Name,
    ShiftType Shift,
    WorkerStatus Status,
    DateTimeOffset HiredAt,
    DateTimeOffset ExpectedDeathAt,
    decimal EmployerTaxRate,
    bool SafetyShoes,
    DateTimeOffset CreatedAt,
    DateTimeOffset LastModifiedAt,
    DateTimeOffset LastLoadedAt
);