using System.Collections.Concurrent;
using PersonalRegister.Domain;
using System;
using System.Collections.Generic;
using System.Linq;
using PersonalRegister.Services; // NÖDVÄNDIGT: För att få SimulationSettings

namespace PersonalRegister.Persistence
{
    // Fix 1: Lägger till ISnapshotStore i konstruktorn
    public sealed class InMemoryWorkerRepository(SimulationSettings settings, ISnapshotStore<Worker> snapshotStore) : IWorkerRepository
    {
        private readonly ConcurrentDictionary<string, Worker> _byId = new();
        private readonly SimulationSettings _settings = settings;
        // Fix 2: Sparar en referens till snapshot store
        private readonly ISnapshotStore<Worker> _snapshotStore = snapshotStore;

        public IEnumerable<Worker> All() => _byId.Values;

        public void ClearAll()
        {
            _byId.Clear();
            // FIX: Tvinga omedelbar sparning efter rensning
            _snapshotStore.Write(All());
        }

        public Worker Upsert(Worker w, DateTimeOffset now)
        {
            if (!w.SafetyShoes)
                throw new InvalidOperationException("Skyddsskor krävs!");

            var isNew = !_byId.ContainsKey(w.Id);

            // FIX: DENNA KODRAD STYR DÖDSTIDEN TILL VÄRDET I SimulationSettings
            // Om WorkerLifespanDays är 1/1440 (1 minut), kommer detta att användas.
            var expected = w.ExpectedDeathAt == default
                ? w.HiredAt.AddDays(_settings.WorkerLifespanDays) // Använder nu den dynamiska inställningen!
                : w.ExpectedDeathAt;

            var tax = (w.Shift == ShiftType.NIGHT) ? 0.3342m : 0.3142m;

            var entity = w with
            {
                ExpectedDeathAt = expected,
                EmployerTaxRate = tax,
                Status = w.Status == default ? WorkerStatus.ACTIVE : w.Status,
                CreatedAt = isNew ? now : w.CreatedAt,
                LastModifiedAt = now,
                LastLoadedAt = w.LastLoadedAt == default ? now : w.LastLoadedAt
            };

            _byId[entity.Id] = entity;
            
            // FIX 3: Tvinga omedelbar sparning efter varje Upsert (lägg till/uppdatera)
            _snapshotStore.Write(All()); 
            
            return entity;
        }

        public IEnumerable<Worker> Search(string? q, ShiftType? shift, WorkerStatus? status, int take = 200, int skip = 0)
        {
            var e = _byId.Values.AsEnumerable();
    
            // --- Filtreringslogik (befintlig) ---
            if (!string.IsNullOrWhiteSpace(q))
                e = e.Where(x => x.Name.Contains(q, StringComparison.OrdinalIgnoreCase));
            if (shift is { } s)
                e = e.Where(x => x.Shift == s);
            if (status is { } st)
                e = e.Where(x => x.Status == st);
    
            // --- NY SORTERINGSLOGIK: Prioritera ACTIVE ---
            e = e.OrderBy(w => w.Status == WorkerStatus.ACTIVE ? 0 : 1) // Active får värde 0, andra 1
                .ThenBy(w => w.Name); // Sortera sedan alfabetiskt på namn
           
            return e.Skip(skip).Take(take);
        }

        public bool Delete(string id)
        {
            var success = _byId.TryRemove(id, out _);
            // FIX 4: Tvinga omedelbar sparning efter radering
            if (success) 
            {
                _snapshotStore.Write(All());
            }
            return success;
        }

        public bool TryGet(string id, out Worker w) => _byId.TryGetValue(id, out w!);
    }
}
