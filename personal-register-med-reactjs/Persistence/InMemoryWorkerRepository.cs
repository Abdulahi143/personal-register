using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Linq;
using PersonalRegister.Domain;
using PersonalRegister.Services;
using PersonalRegister.Persistence;

namespace PersonalRegister.Persistence
{
    public sealed class InMemoryWorkerRepository : IWorkerRepository
    {
        private readonly ConcurrentDictionary<string, Worker> _byId = new();
        private readonly SimulationSettings _settings;
        private readonly ISnapshotStore<Worker> _snapshotStore;
        private readonly ConcurrentQueue<Worker> _deceasedLog = new();

        public IEnumerable<Worker> DeceasedLog => _deceasedLog;
/*Abdulahi*/
        // NYA: räkning av födda och döda
        public int TotalBirths { get; private set; } = 0;
        public int TotalDeaths { get; private set; } = 0;

        public InMemoryWorkerRepository(SimulationSettings settings, ISnapshotStore<Worker> snapshotStore)
        {
            _settings = settings ?? throw new ArgumentNullException(nameof(settings));
            _snapshotStore = snapshotStore ?? throw new ArgumentNullException(nameof(snapshotStore));
        }

        public IEnumerable<Worker> All() => _byId.Values;

        public void ClearAll()
        {
            _byId.Clear();
            _deceasedLog.Clear();
            TotalBirths = 0;
            TotalDeaths = 0;

            // Persist immediately
            _snapshotStore.WriteAsync(All()).GetAwaiter().GetResult();
        }

        public Worker Upsert(Worker w, DateTimeOffset now)
        {
            if (!w.SafetyShoes) throw new InvalidOperationException("Safety shoes required.");

            var isNew = !_byId.ContainsKey(w.Id);

            var expected = w.ExpectedDeathAt == default
                ? w.HiredAt.AddDays(_settings.WorkerLifespanDays)
                : w.ExpectedDeathAt;

            var tax = w.Shift == ShiftType.NIGHT ? 0.3342m : 0.3142m;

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

            if (isNew) TotalBirths++;

            // Persist immediately after upsert
            _snapshotStore.WriteAsync(All()).GetAwaiter().GetResult();

            return entity;
        }

        public IEnumerable<Worker> Search(string? q, ShiftType? shift, WorkerStatus? status, int take = 200, int skip = 0)
        {
            var e = _byId.Values.AsEnumerable();

            if (!string.IsNullOrWhiteSpace(q))
                e = e.Where(x => x.Name.Contains(q, StringComparison.OrdinalIgnoreCase));
            if (shift is { } s)
                e = e.Where(x => x.Shift == s);
            if (status is { } st)
                e = e.Where(x => x.Status == st);

            e = e.OrderBy(w => w.Status == WorkerStatus.ACTIVE ? 0 : 1)
                 .ThenBy(w => w.Name);

            return e.Skip(skip).Take(take);
        }

        public bool Delete(string id)
        {
            if (_byId.TryRemove(id, out var removed))
            {
                _deceasedLog.Enqueue(removed);
                TotalDeaths++;

                // Persist immediately
                _snapshotStore.WriteAsync(All()).GetAwaiter().GetResult();

                return true;
            }
            return false;
        }

        public bool TryGet(string id, out Worker w) => _byId.TryGetValue(id, out w!);
    }
}
