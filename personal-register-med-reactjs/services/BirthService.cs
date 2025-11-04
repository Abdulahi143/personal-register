using PersonalRegister.Domain;
using PersonalRegister.Persistence;

namespace PersonalRegister.Services;

public sealed class BirthService(
    IWorkerRepository repo,
    ILogger<BirthService> log,
    SimulationSettings settings) : BackgroundService
{
    private static readonly string[] Names = { "Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta" };
    private static readonly Random Random = new();
    
    // Vi använder ett intervall för att garantera att det föds Fler än det dör.
    // Detta ger dynamisk befolkningsökning.
    private const int MinBirthCount = 10; 
    private const int MaxBirthCount = 15; 

    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            try
            {
                var now = DateTimeOffset.UtcNow;
                var added = 0;
                
                // Generera ett slumpmässigt antal födslar inom intervallet 10-15
                int birthsToCreate = Random.Next(MinBirthCount, MaxBirthCount + 1);
                
                for (int i = 0; i < birthsToCreate; i++)
                {
                    var newWorker = new Worker(
                        Id: Guid.NewGuid().ToString("N"),
                        // Slumpmässigt namn + ID
                        Name: Names[Random.Next(Names.Length)] + " " + Random.Next(100),
                        Shift: Random.Next(2) == 0 ? ShiftType.DAY : ShiftType.NIGHT,
                        Status: WorkerStatus.ACTIVE,
                        HiredAt: now,
                        ExpectedDeathAt: default, // Sätts i Upsert/Repository
                        EmployerTaxRate: 0m,
                        SafetyShoes: true,
                        CreatedAt: now,
                        LastModifiedAt: now,
                        LastLoadedAt: now
                    );
                    repo.Upsert(newWorker, now);
                    added++;
                }

                if (added > 0)
                    log.LogInformation("BirthService added {Count} new workers.", added);
            }
            catch (Exception ex)
            {
                log.LogError(ex, "BirthService tick failed");
            }

            // Använder settings.BirthInterval
            await Task.Delay(settings.BirthInterval, ct);
        }
    }
}
