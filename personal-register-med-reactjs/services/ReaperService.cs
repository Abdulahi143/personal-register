using PersonalRegister.Domain;
using PersonalRegister.Persistence;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace PersonalRegister.Services;

// Said: OBS! Konstruktorn har ändrats för att ta emot SimulationSettings
public sealed class ReaperService(
    IWorkerRepository repo, 
    ILogger<ReaperService> log,
    SimulationSettings settings) : BackgroundService 
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        while (!ct.IsCancellationRequested)
        {
            try
            {
                var now = DateTimeOffset.UtcNow;
                var deletedCount = 0;
                
                // Iterera över alla arbetare
                foreach (var w in repo.All())
                {
                    // Ömer: KONTROLL: Är arbetaren aktiv OCH har livslängden passerats?
                    if (w.Status == WorkerStatus.ACTIVE &&
                        w.ExpectedDeathAt != default &&
                        w.ExpectedDeathAt <= now)
                    {
                        // FIX: Istället för att uppdatera status till DECEASED, tar vi bort posten helt.
                        // Detta tar bort myran från RAM och triggar en sparning i kontrollen (WorkersController).
                        repo.Delete(w.Id); 
                        deletedCount++;
                    }
                    // OBS: WorkerStatus.TERMINATED (manuellt avslutade) behålls för revision/historik.
                }
                
                if (deletedCount > 0)
                    log.LogInformation("Reaper permanently DELETED {Count} workers that reached the end of their lifespan.", deletedCount);
            }
            catch (Exception ex)
            {
                log.LogError(ex, "Reaper tick failed");
            }

            // Använder settings.ReaperInterval
            await Task.Delay(settings.ReaperInterval, ct);
        }
    }
}